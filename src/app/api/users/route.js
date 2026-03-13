import { getDb } from '@/lib/db';
import { NextResponse } from 'next/server';

// GET all users
export async function GET() {
  try {
    const db = await getDb();
    const users = await db.all('SELECT user_id, username, role, created_at FROM USERS ORDER BY user_id');
    return NextResponse.json({ success: true, data: users });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// POST create a new user
export async function POST(request) {
  try {
    const { username, password, role } = await request.json();
    if (!username || !password) {
      return NextResponse.json({ success: false, error: 'Username and password are required' }, { status: 400 });
    }
    const db = await getDb();
    const existing = await db.get('SELECT user_id FROM USERS WHERE username = ?', [username]);
    if (existing) {
      return NextResponse.json({ success: false, error: 'Username already exists' }, { status: 409 });
    }
    const result = await db.run(
      'INSERT INTO USERS (username, password, role) VALUES (?, ?, ?)',
      [username, password, role || 'user']
    );
    return NextResponse.json({ success: true, data: { user_id: result.lastID } });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
