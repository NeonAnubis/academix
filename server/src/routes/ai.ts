import { Router, Response } from 'express';
import pool from '../config/database';
import openai from '../config/openai';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// AI Tutor Chat
router.post('/chat', authenticate, async (req: AuthRequest, res: Response) => {
  const { message, course_id } = req.body;

  try {
    let courseContext = '';
    if (course_id) {
      const course = await pool.query(
        'SELECT title, description, category FROM courses WHERE id = $1 AND tenant_id = $2',
        [course_id, req.user!.tenant_id]
      );
      if (course.rows.length > 0) {
        courseContext = `The student is currently studying the course "${course.rows[0].title}" which is about: ${course.rows[0].description}. Category: ${course.rows[0].category}.`;
      }
    }

    const history = await pool.query(
      `SELECT message, response FROM ai_chat_history
       WHERE user_id = $1 AND tenant_id = $2
       ORDER BY created_at DESC LIMIT 5`,
      [req.user!.id, req.user!.tenant_id]
    );

    const messages: any[] = [
      {
        role: 'system',
        content: `You are an AI tutor assistant for an educational platform called Academix. You help students learn and understand their course materials. Be encouraging, clear, and educational in your responses. ${courseContext} Keep responses concise but thorough.`,
      },
    ];

    history.rows.reverse().forEach((h: any) => {
      messages.push({ role: 'user', content: h.message });
      messages.push({ role: 'assistant', content: h.response });
    });

    messages.push({ role: 'user', content: message });

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages,
      max_tokens: 1000,
      temperature: 0.7,
    });

    const response = completion.choices[0].message.content || 'I apologize, I could not generate a response.';

    await pool.query(
      `INSERT INTO ai_chat_history (user_id, tenant_id, course_id, message, response)
       VALUES ($1, $2, $3, $4, $5)`,
      [req.user!.id, req.user!.tenant_id, course_id, message, response]
    );

    res.json({ response });
  } catch (error: any) {
    console.error('AI chat error:', error);
    res.status(500).json({ error: 'AI service temporarily unavailable' });
  }
});

// Generate quiz questions
router.post('/generate-quiz', authenticate, async (req: AuthRequest, res: Response) => {
  if (!['admin', 'instructor', 'super_admin'].includes(req.user!.role)) {
    res.status(403).json({ error: 'Insufficient permissions' });
    return;
  }

  const { topic, difficulty, count } = req.body;

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a quiz generator for an educational platform. Generate multiple choice quiz questions in JSON format.',
        },
        {
          role: 'user',
          content: `Generate ${count || 5} multiple choice questions about "${topic}" at ${difficulty || 'intermediate'} difficulty level. Return as JSON array with format: [{"question": "...", "options": ["A...", "B...", "C...", "D..."], "correct_answer": 0, "explanation": "..."}]`,
        },
      ],
      max_tokens: 2000,
      temperature: 0.8,
      response_format: { type: 'json_object' },
    });

    const content = completion.choices[0].message.content;
    const questions = JSON.parse(content || '{"questions": []}');
    res.json(questions);
  } catch (error) {
    console.error('Quiz generation error:', error);
    res.status(500).json({ error: 'Failed to generate quiz' });
  }
});

// Summarize content
router.post('/summarize', authenticate, async (req: AuthRequest, res: Response) => {
  const { content, type } = req.body;

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are an educational content summarizer. Create clear, concise summaries that help students learn.',
        },
        {
          role: 'user',
          content: `Please provide a ${type || 'brief'} summary of the following content:\n\n${content}`,
        },
      ],
      max_tokens: 500,
      temperature: 0.5,
    });

    res.json({ summary: completion.choices[0].message.content });
  } catch (error) {
    res.status(500).json({ error: 'Failed to summarize content' });
  }
});

// Get chat history
router.get('/history', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { course_id } = req.query;
    let query = 'SELECT * FROM ai_chat_history WHERE user_id = $1 AND tenant_id = $2';
    const params: any[] = [req.user!.id, req.user!.tenant_id];

    if (course_id) {
      query += ' AND course_id = $3';
      params.push(course_id);
    }

    query += ' ORDER BY created_at DESC LIMIT 50';
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch chat history' });
  }
});

export default router;
