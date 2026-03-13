import { getDb } from '@/lib/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const tool = searchParams.get('tool');
    const db = await getDb();
    
    let query = 'SELECT * FROM QUIZ';
    const params = [];

    if (tool) {
      query += ' WHERE tool = ?';
      params.push(tool);
    }

    const rows = await db.all(query, params);
    return Response.json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching quizzes:', error);
    return Response.json({ success: false, error: 'Failed to fetch quizzes' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { question_text, answer_option_1, answer_option_2, answer_option_3, answer_option_4, correct_answer, tool } = body;
    const db = await getDb();

    const query = `
      INSERT INTO QUIZ 
      (question_text, answer_option_1, answer_option_2, answer_option_3, answer_option_4, correct_answer, tool)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    
    const result = await db.run(query, [
      question_text, answer_option_1, answer_option_2, answer_option_3, answer_option_4, correct_answer, tool
    ]);

    return Response.json({ success: true, id: result.lastID });
  } catch (error) {
    console.error('Error creating quiz:', error);
    return Response.json({ success: false, error: 'Failed to create quiz' }, { status: 500 });
  }
}
