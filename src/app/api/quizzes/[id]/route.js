import pool from '@/lib/db-sqlite';

export async function PUT(request, { params }) {
  try {
    const id = (await params).id;
    const body = await request.json();
    const { question_text, answer_option_1, answer_option_2, answer_option_3, answer_option_4, correct_answer, tool } = body;

    const query = `
      UPDATE QUIZ SET 
        question_text = ?, 
        answer_option_1 = ?, 
        answer_option_2 = ?, 
        answer_option_3 = ?, 
        answer_option_4 = ?, 
        correct_answer = ?, 
        tool = ?
      WHERE question_id = ?
    `;

    await pool.query(query, [
      question_text, answer_option_1, answer_option_2, answer_option_3, answer_option_4, correct_answer, tool, id
    ]);

    return Response.json({ success: true });
  } catch (error) {
    console.error('Error updating quiz:', error);
    return Response.json({ success: false, error: 'Failed to update quiz' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const id = (await params).id;
    
    await pool.query('DELETE FROM QUIZ WHERE question_id = ?', [id]);

    return Response.json({ success: true });
  } catch (error) {
    console.error('Error deleting quiz:', error);
    return Response.json({ success: false, error: 'Failed to delete quiz' }, { status: 500 });
  }
}
