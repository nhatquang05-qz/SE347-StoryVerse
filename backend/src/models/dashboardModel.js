const { getConnection } = require('../db/connection');

const DashboardModel = {
  getDashboardStats: async (period) => {
    const connection = getConnection();
    
    let dateCondition = '';
    let chartDateFormat = '%Y-%m-%d'; 
    
    if (period === 'day') {
        dateCondition = 'AND DATE(o.createdAt) = CURDATE()';
        chartDateFormat = '%H:00'; 
    } else if (period === 'month') {
        dateCondition = 'AND MONTH(o.createdAt) = MONTH(CURRENT_DATE()) AND YEAR(o.createdAt) = YEAR(CURRENT_DATE())';
        chartDateFormat = '%Y-%m-%d';
    } else if (period === 'year') {
        dateCondition = 'AND YEAR(o.createdAt) = YEAR(CURRENT_DATE())';
        chartDateFormat = '%Y-%m'; 
    } else if (period === 'all') {
        dateCondition = '';
        chartDateFormat = '%Y-%m';
    }

    const userDateCondition = dateCondition.replace(/o\./g, 'u.').replace(/createdAt/g, 'acc_created_at');
    const txDateCondition = dateCondition.replace(/o\./g, 't.');

    // 1. Thống kê tổng quan (Stats Cards)
    const [revenueStats] = await connection.execute(`
        SELECT COALESCE(SUM(totalAmount), 0) as revenue 
        FROM orders o 
        WHERE status IN ('PAID', 'COMPLETED', 'DELIVERED') ${dateCondition}
    `);

    const [orderCostStats] = await connection.execute(`
        SELECT COALESCE(SUM(COALESCE(NULLIF(oi.costPrice, 0), c.costPrice, 0) * oi.quantity), 0) as totalCost
        FROM order_items oi
        JOIN orders o ON oi.orderId = o.id
        LEFT JOIN comics c ON oi.comicId = c.id
        WHERE o.status IN ('PAID', 'COMPLETED', 'DELIVERED') ${dateCondition}
    `);

    const [rechargeStats] = await connection.execute(`
        SELECT
            COALESCE(SUM(t.amount), 0) as revenue,
            COUNT(*) as count
        FROM payment_transactions t
        WHERE UPPER(t.type) IN ('RECHARGE', 'DEPOSIT')
            AND UPPER(t.status) IN ('SUCCESS', 'COMPLETED', 'PAID')
            ${txDateCondition}
    `);

    const [userStats] = await connection.execute(`
        SELECT COUNT(*) as count FROM users u WHERE 1=1 ${userDateCondition}
    `);

    const [orderStats] = await connection.execute(`
        SELECT COUNT(*) as count FROM orders o WHERE 1=1 ${dateCondition}
    `);

    const [comicStats] = await connection.execute('SELECT COUNT(*) as count FROM comics');
    const [operations] = await connection.execute(`
        SELECT
            COALESCE(SUM(status = 'PENDING'), 0) AS pending,
            COALESCE(SUM(status = 'SHIPPING'), 0) AS shipping,
            COALESCE(SUM(status = 'PAYMENT_FAILED'), 0) AS paymentFailed
        FROM orders
    `);

    const [inventoryStats] = await connection.execute(`
        SELECT
            COUNT(*) AS physicalTitles,
            COALESCE(SUM(stockQuantity), 0) AS totalUnits,
            COALESCE(SUM(stockQuantity * costPrice), 0) AS totalInventoryValue,
            COALESCE(SUM(stockQuantity = 0), 0) AS outOfStockCount,
            COALESCE(SUM(stockQuantity > 0 AND stockQuantity <= lowStockThreshold), 0) AS lowStockCount
        FROM comics
        WHERE isDigital = 0
    `);

    // 2. Biểu đồ Doanh thu đơn hàng, Doanh thu nạp xu & Lợi nhuận thực tế (Line Chart)
    const [revenueChart] = await connection.execute(`
        SELECT DATE_FORMAT(o.createdAt, ?) as date, COALESCE(SUM(o.totalAmount), 0) as total
        FROM orders o
        WHERE o.status IN ('PAID', 'COMPLETED', 'DELIVERED') ${dateCondition}
        GROUP BY date
        ORDER BY date ASC
    `, [chartDateFormat]);

    const [orderCostChart] = await connection.execute(`
        SELECT DATE_FORMAT(o.createdAt, ?) as date, COALESCE(SUM(COALESCE(NULLIF(oi.costPrice, 0), c.costPrice, 0) * oi.quantity), 0) as total
        FROM order_items oi
        JOIN orders o ON oi.orderId = o.id
        LEFT JOIN comics c ON oi.comicId = c.id
        WHERE o.status IN ('PAID', 'COMPLETED', 'DELIVERED') ${dateCondition}
        GROUP BY date
        ORDER BY date ASC
    `, [chartDateFormat]);

    const [rechargeChart] = await connection.execute(`
        SELECT DATE_FORMAT(t.createdAt, ?) as date, COALESCE(SUM(t.amount), 0) as total
        FROM payment_transactions t
        WHERE UPPER(t.type) IN ('RECHARGE', 'DEPOSIT')
            AND UPPER(t.status) IN ('SUCCESS', 'COMPLETED', 'PAID')
            ${txDateCondition}
        GROUP BY date
        ORDER BY date ASC
    `, [chartDateFormat]);

    const orderRevByDate = new Map(revenueChart.map((row) => [row.date, Number(row.total || 0)]));
    const orderCostByDate = new Map(orderCostChart.map((row) => [row.date, Number(row.total || 0)]));
    const rechargeByDate = new Map(rechargeChart.map((row) => [row.date, Number(row.total || 0)]));
    const allDates = [...new Set([...orderRevByDate.keys(), ...rechargeByDate.keys()])].sort();

    const profitChart = allDates.map((date) => {
        const ordRev = orderRevByDate.get(date) || 0;
        const ordCost = orderCostByDate.get(date) || 0;
        const recRev = rechargeByDate.get(date) || 0;
        return {
            date,
            total: Number((ordRev - ordCost + recRev).toFixed(2)),
        };
    });

    const orderRevenue = Number(revenueStats[0].revenue || 0);
    const orderCost = Number(orderCostStats[0].totalCost || 0);
    const orderProfit = Number((orderRevenue - orderCost).toFixed(2));
    const rechargeRevenue = Number(rechargeStats[0].revenue || 0);
    const rechargeCount = Number(rechargeStats[0].count || 0);
    const totalRevenue = Number((orderRevenue + rechargeRevenue).toFixed(2));
    const actualProfit = Number((orderProfit + rechargeRevenue).toFixed(2));
    const profitMargin =
        totalRevenue > 0 ? Number(((actualProfit / totalRevenue) * 100).toFixed(1)) : 0;

    // 3. Biểu đồ User mới (Bar Chart)
    const [userChart] = await connection.execute(`
        SELECT DATE_FORMAT(acc_created_at, ?) as date, COUNT(*) as count
        FROM users u
        WHERE 1=1 ${userDateCondition}
        GROUP BY date
        ORDER BY date ASC
    `, [chartDateFormat]);

    // 4. Biểu đồ Đơn hàng (Doughnut/Pie) - Trả về danh sách trạng thái
    const [orderChart] = await connection.execute(`
        SELECT DATE_FORMAT(createdAt, ?) as date, COUNT(*) as count
        FROM orders o
        WHERE 1=1 ${dateCondition}
        GROUP BY date
        ORDER BY date ASC
    `, [chartDateFormat]);

    // 5. Top Truyện Bán Chạy 
    const [topComics] = await connection.execute(`
        SELECT 
            c.id, 
            c.title, 
            c.author, 
            c.coverImageUrl,
            COALESCE(SUM(oi.quantity), 0) as salesCount, -- Đã sửa thành tổng số lượng
            COALESCE(SUM(oi.price * oi.quantity), 0) as totalRevenue
        FROM order_items oi
        JOIN orders o ON oi.orderId = o.id
        JOIN comics c ON oi.comicId = c.id
        WHERE o.status IN ('PAID', 'COMPLETED', 'DELIVERED') ${dateCondition}
        GROUP BY c.id
        ORDER BY salesCount DESC
        LIMIT 5
    `);

    // 6. Giao dịch gần đây
    const [transactions] = await connection.execute(`
        SELECT 
            t.id, t.transactionCode, t.orderId, t.amount, t.status, t.type, t.createdAt,
            u.fullName as user_name
        FROM payment_transactions t
        LEFT JOIN users u ON t.userId = u.id
        ORDER BY t.createdAt DESC
        LIMIT 10
    `);

    // 7. Thống kê Thể loại (Radar)
    const [genreStats] = await connection.execute(`
        SELECT g.name, COUNT(cg.comicId) as count
        FROM genres g
        LEFT JOIN comic_genres cg ON g.id = cg.genreId
        GROUP BY g.id
        ORDER BY count DESC
        LIMIT 6
    `);

    // 8. Nguồn doanh thu - Dựa trên phương thức thanh toán đơn hàng + nạp xu
    const [revenueSource] = await connection.execute(`
        SELECT paymentMethod, SUM(totalAmount) as total
        FROM orders o
        WHERE status IN ('PAID', 'COMPLETED', 'DELIVERED') ${dateCondition}
        GROUP BY paymentMethod
    `);

    const revenueSourceLabels = revenueSource.map((r) => r.paymentMethod);
    const revenueSourceData = revenueSource.map((r) => Number(r.total || 0));
    if (rechargeRevenue > 0) {
        revenueSourceLabels.push('RECHARGE_VNPAY');
        revenueSourceData.push(rechargeRevenue);
    }

    return {
        operations: {
            pending: Number(operations[0].pending),
            shipping: Number(operations[0].shipping),
            paymentFailed: Number(operations[0].paymentFailed)
        },
        inventory: {
            physicalTitles: Number(inventoryStats[0].physicalTitles),
            totalUnits: Number(inventoryStats[0].totalUnits),
            totalInventoryValue: Number(inventoryStats[0].totalInventoryValue),
            outOfStockCount: Number(inventoryStats[0].outOfStockCount),
            lowStockCount: Number(inventoryStats[0].lowStockCount)
        },
        stats: {
            revenue: orderRevenue,
            orderRevenue,
            orderCost,
            orderProfit,
            rechargeRevenue,
            rechargeCount,
            totalRevenue,
            actualProfit,
            profitMargin,
            users: userStats[0].count,
            orders: orderStats[0].count,
            comics: comicStats[0].count
        },
        charts: {
            revenue: revenueChart,
            recharge: rechargeChart,
            profit: profitChart,
            users: userChart,
            orders: orderChart
        },
        transactions,
        topComics,
        genreStats: {
            labels: genreStats.map(g => g.name),
            data: genreStats.map(g => g.count)
        },
        revenueSource: {
            labels: revenueSourceLabels,
            data: revenueSourceData
        }
    };
  }
};

module.exports = DashboardModel;
