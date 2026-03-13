import { getDb } from '@/lib/db';
import { NextResponse } from 'next/server';

// GET results (all or by username)
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get('username');
    const db = await getDb();
    
    let results;
    if (username) {
      results = await db.all(
        'SELECT * FROM QUIZ_RESULTS WHERE username = ? ORDER BY completed_at DESC',
        [username]
      );
    } else {
      results = await db.all('SELECT * FROM QUIZ_RESULTS ORDER BY completed_at DESC');
    }
    return NextResponse.json({ success: true, data: results });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// POST save a quiz result
export async function POST(request) {
  try {
    const { username, tool, score, total } = await request.json();
    if (!username || !tool || score === undefined || !total) {
      return NextResponse.json({ success: false, error: 'All fields are required' }, { status: 400 });
    }
    const percentage = Math.round((score / total) * 100);
    const db = await getDb();
    const result = await db.run(
      'INSERT INTO QUIZ_RESULTS (username, tool, score, total, percentage) VALUES (?, ?, ?, ?, ?)',
      [username, tool, score, total, percentage]
    );
    return NextResponse.json({ success: true, data: { result_id: result.lastID, percentage } });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
