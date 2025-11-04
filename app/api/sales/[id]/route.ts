import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Sale from '@/lib/models/Sale';

export async function GET(request: Request, { params }: { params: { id: string } }) {
  await dbConnect();
  try {
    const sale = await Sale.findById(params.id);
    
    if (!sale) {
      return NextResponse.json({ success: false, error: "Sale not found" }, { status: 404 });
    }
    
    return NextResponse.json({ success: true, data: sale });
    
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}