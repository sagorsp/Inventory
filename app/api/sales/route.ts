import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Product from '@/lib/models/Product';
import Sale from '@/lib/models/Sale';
import mongoose from 'mongoose'; // <-- 1. IMPORT MONGOOSE

// GET all sales (this function stays the same)
export async function GET() {
  await dbConnect();
  try {
    const sales = await Sale.find({}).sort({ saleDate: -1 });
    return NextResponse.json({ success: true, data: sales });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

// POST a new sale (This is the updated function)
export async function POST(request: Request) {
  await dbConnect();
  
  const body = await request.json();
  const { 
    productId, costPrice, sellingPrice, profit, 
    imei, model, storage, color 
  } = body;

  if (!productId) {
    return NextResponse.json({ success: false, error: "Product ID is missing" }, { status: 400 });
  }

  // 2. Start a Transaction
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // 3. Create the sale record
    const sale = await Sale.create([{
      productId: productId,
      imei: imei,
      model: model,
      storage: storage,
      color: color,
      sellingPrice: sellingPrice,
      costPrice: costPrice,
      profit: profit,
      saleDate: new Date(),
    }], { session }); // Pass the session

    // 4. Delete the product from inventory
    const deletedProduct = await Product.findByIdAndDelete(productId).session(session);

    if (!deletedProduct) {
      throw new Error("Product not found. Sale canceled.");
    }
    
    // 5. If both succeed, commit the transaction
    await session.commitTransaction();
    session.endSession();

    return NextResponse.json({ success: true, data: { sale: sale[0] } }, { status: 201 });
  
  } catch (error: any)
  {
    // 6. If anything fails, abort
    await session.abortTransaction();
    session.endSession();
    return NextResponse.json({ success: false, error: `Transaction failed: ${error.message}` }, { status: 400 });
  }
}