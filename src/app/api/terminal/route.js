import { spawn } from 'child_process';
import { NextResponse } from 'next/server';

/**
 * API for executing real network commands on the server with REAL-TIME STREAMING.
 */

const VALID_TARGET_REGEX = /^[a-zA-Z0-9.-]+$/;

export async function POST(request) {
  try {
    const { command, target } = await request.json();

    // 1. Validate Command 
    const allowedCommands = ['ping', 'tracert', 'nslookup', 'netstat'];
    if (!allowedCommands.includes(command)) {
      return NextResponse.json({ error: 'Command not recognized or allowed.' }, { status: 400 });
    }

    // 2. Validate Target
    if (command !== 'netstat' && (!target || !VALID_TARGET_REGEX.test(target))) {
       return NextResponse.json({ error: 'Invalid hostname, domain, or IP address format.' }, { status: 400 });
    }

    // 3. Prepare arguments for spawn (Windows specific)
    let executable = command;
    let args = [];

    if (command === 'ping') {
      args = ['-n', '4', target];
    } else if (command === 'tracert') {
      args = ['-h', '10', target];
    } else if (command === 'nslookup') {
      args = [target];
    } else if (command === 'netstat') {
      args = ['-an'];
    }

    // 4. Create a streaming response
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(controller) {
        // Use shell: true for better Windows support with built-in commands
        const child = spawn(executable, args, { shell: true });

        child.stdout.on('data', (data) => {
          controller.enqueue(encoder.encode(data.toString()));
        });

        child.stderr.on('data', (data) => {
          controller.enqueue(encoder.encode(data.toString()));
        });

        child.on('error', (err) => {
          controller.enqueue(encoder.encode(`\nError: ${err.message}`));
          controller.close();
        });

        child.on('close', () => {
          controller.close();
        });
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
      },
    });

  } catch (err) {
    console.error('Terminal Streaming API Error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
