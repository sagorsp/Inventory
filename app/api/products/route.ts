import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Product from '@/lib/models/Product';
import Purchase from '@/lib/models/Purchase'; // <-- 1. IMPORT PURCHASE

export async function GET() {
  await dbConnect();
  try {
    const products = await Product.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: products });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function POST(request: Request) {
  await dbConnect();
  try {
    const body = await request.json();
    
    // 2. Create the product in inventory
    const product = await Product.create(body);
    
    // 3. Create a log in purchase history
    await Purchase.create({
      imei: body.imei,
      model: body.model,
      storage: body.storage,
      color: body.color,
      costPrice: body.costPrice,
      vendorName: body.vendorName,
      purchaseDate: new Date()
    });
    
    return NextResponse.json({ success: true, data: product }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}