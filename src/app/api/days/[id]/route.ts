import { getDb } from '@/lib/db';
import { DaysType } from '@/src/shared-types/sharedTypes';
import { error } from 'console';
import { NextResponse } from 'next/server';
import { extractUserIdFromRequest } from '../route';
import { dataTasks } from '@/src/mock/dataTasks';

export async function GET(
  request: Request,
  contex: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await contex.params;
    const db = await getDb();
    const day = await db.get<DaysType>('SELECT * FROM days WHERE _idDay = ?', [
      id,
    ]);

    if (!day) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    return NextResponse.json(day as DaysType);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Unknown Server Error';

    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  contex: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await contex.params;
    const db = await getDb();

    // проверяем аутентификацию
    const userIdFromAuth = extractUserIdFromRequest(request);
    const url = new URL(request.url);
    const userIdFromUrl = url.searchParams.get('userId');
    const userIdFinal = userIdFromAuth ?? userIdFromUrl ?? 'demo';

    if (!userIdFinal) {
      return NextResponse.json({ error: 'No authentication' }, { status: 401 });
    }

    // смотрим, есть ли такой день у пользователя

    const dayToDelete = await db.get<{ _idDay: string; userId: string }>(
      'SELECT _idDay, userId FROM days WHERE _idDay = ? AND userId = ?',
      [id, userIdFinal],
    );

    if (!dayToDelete) {
      return NextResponse.json({ error: 'Day not found' }, { status: 404 });
    }

    // защита архива: проверяем, что это самый последний созданный день

    const latestDay = await db.get<{ _idDay: string }>(
      'SELECT _idDay FROM days WHERE userId = ? ORDER BY currentDay DESC LIMIT 1',
      [userIdFinal],
    );

    if (!latestDay || dayToDelete._idDay !== latestDay._idDay) {
      return NextResponse.json(
        {
          error: 'Удалить можно только последний созданный день',
        },
        { status: 403 },
      );
    }

    // поэтапное удаление:
    // сначала удаляем задачи из этого дня
    // потом удаляем сам день

    try {
      await db.run('DELETE FROM tasks WHERE dayId = ? AND userId = ?', [
        id,
        userIdFinal,
      ]);

      await db.run('DELETE FROM days WHERE _idDay = ? AND userId = ?', [
        id,
        userIdFinal,
      ]);

      return NextResponse.json({ success: true, deletedDay: id });
    } catch (txError) {
      throw txError;
    }
  } catch (error: unknown) {
    console.log('DELETE api/days/[id] error, ', error);
    const message =
      error instanceof Error ? error.message : 'Unknown Server Error';

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
