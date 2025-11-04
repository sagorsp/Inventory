import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Purchase from '@/lib/models/Purchase';

export async function GET() {
  await dbConnect();
  try {
    const purchases = await Purchase.find({}).sort({ purchaseDate: -1 });
    return NextResponse.json({ success: true, data: purchases });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}