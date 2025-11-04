import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Product from '@/lib/models/Product';
import Sale from '@/lib/models/Sale';

export async function GET() {
  await dbConnect();
  
  try {
    // 1. Get all sales
    const sales = await Sale.find({});
    
    // 2. Get all inventory
    const inventory = await Product.find({});

    // 3. Calculate All-Time Stats
    const { totalRevenue, totalCost, totalProfit } = sales.reduce(
      (acc, sale) => {
        acc.totalRevenue += sale.sellingPrice || 0;
        acc.totalCost += sale.costPrice || 0;
        acc.totalProfit += sale.profit || 0;
        return acc;
      },
      { totalRevenue: 0, totalCost: 0, totalProfit: 0 }
    );

    // 4. Calculate Today's Stats
    const today = new Date().setHours(0, 0, 0, 0);
    const todaysSales = sales.filter(sale => {
      const saleDate = new Date(sale.saleDate).setHours(0, 0, 0, 0);
      return saleDate === today;
    });

    const todaysRevenue = todaysSales.reduce((acc, sale) => acc + (sale.sellingPrice || 0), 0);
    const todaysProfit = todaysSales.reduce((acc, sale) => acc + (sale.profit || 0), 0);

    // 5. Calculate Stock Stats
    const totalStockItems = inventory.reduce((acc, item) => acc + (item.quantity || 0), 0);
    const totalStockValue = inventory.reduce((acc, item) => acc + ((item.costPrice || 0) * (item.quantity || 0)), 0);
    const distinctProductLines = inventory.length;
    
    // 6. Send all data
    const data = {
      totalRevenue,
      totalCost,
      totalProfit,
      todaysRevenue,
      todaysProfit,
      todaysSalesCount: todaysSales.length,
      totalStockItems,
      totalStockValue,
      distinctProductLines,
    };

    return NextResponse.json({ success: true, data: data });

  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}