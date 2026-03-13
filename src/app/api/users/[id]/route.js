import { getDb } from '@/lib/db';
import { NextResponse } from 'next/server';

// PUT update user
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const { username, password, role } = await request.json();
    const db = await getDb();
    // Check for duplicate username (exclude current user)
    if (username) {
      const existing = await db.get('SELECT user_id FROM USERS WHERE username = ? AND user_id != ?', [username, id]);
      if (existing) {
        return NextResponse.json({ success: false, error: 'Username already exists' }, { status: 409 });
      }
    }
    let query, values;
    if (password) {
      query = 'UPDATE USERS SET username = ?, password = ?, role = ? WHERE user_id = ?';
      values = [username, password, role, id];
    } else {
      query = 'UPDATE USERS SET username = ?, role = ? WHERE user_id = ?';
      values = [username, role, id];
    }
    await db.run(query, values);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// DELETE user
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const db = await getDb();
    await db.run('DELETE FROM USERS WHERE user_id = ?', [id]);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
