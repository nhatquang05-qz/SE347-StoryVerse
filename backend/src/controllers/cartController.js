const cartModel = require('../models/cartModel');
const FlashSaleModel = require('../models/flashSaleModel');

const enrichCartWithFlashSale = async (cartItems) => {
    if (!cartItems || cartItems.length === 0) return [];

    const enrichedItems = await Promise.all(cartItems.map(async (item) => {
        const saleInfo = await FlashSaleModel.getActiveFlashSaleForComic(item.comicId);

        if (saleInfo) {
            const remainingSaleStock = saleInfo.quantityLimit - saleInfo.soldQuantity;

            if (remainingSaleStock <= 0) {
                return {
                    ...item,
                    price: item.price,
                    finalTotal: item.price * item.quantity, 
                    isFlashSale: false,
                    saleNote: "Đã hết suất Flash Sale"
                };
            }

            if (item.quantity > remainingSaleStock) {
                const saleQty = remainingSaleStock;           
                const normalQty = item.quantity - saleQty;   
                
                const totalLinePrice = (saleQty * saleInfo.salePrice) + (normalQty * item.price);

                return {
                    ...item,
                    originalPrice: item.price, 
                    price: item.price,
                    finalTotal: totalLinePrice, 
                    flashSalePrice: saleInfo.salePrice,
                    isFlashSale: true,
                    isMixedSale: true,
                    saleStockLeft: remainingSaleStock,
                    saleName: saleInfo.saleName,
                    priceBreakdown: {
                        saleQty,
                        salePrice: saleInfo.salePrice,
                        normalQty,
                        normalPrice: item.price
                    }
                };
            }

            return {
                ...item,
                originalPrice: item.price,
                price: saleInfo.salePrice, 
                finalTotal: saleInfo.salePrice * item.quantity, 
                flashSalePrice: saleInfo.salePrice,
                isFlashSale: true,
                saleName: saleInfo.saleName,
            };
        }
        
        return {
            ...item,
            finalTotal: item.price * item.quantity,
            isFlashSale: false
        };
    }));

    return enrichedItems;
};

const getCart = async (req, res) => {
    try {
        const userId = req.userId; 
        const rawCartItems = await cartModel.getCartByUserId(userId);
        const cartItems = await enrichCartWithFlashSale(rawCartItems);
        res.json(cartItems);
    } catch (error) {
        console.error('Get Cart Error:', error);
        res.status(500).json({ message: 'Lỗi tải giỏ hàng' });
    }
};

const addToCart = async (req, res) => {
    try {
        const userId = req.userId;
        const comicId = Number(req.body.comicId);
        const quantity = Number(req.body.quantity);
        if (!Number.isInteger(comicId) || comicId <= 0 || !Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({ message: 'Thông tin sản phẩm hoặc số lượng không hợp lệ.' });
        }

        const comic = await cartModel.getComicStockRaw(comicId);
        if (!comic) {
            return res.status(404).json({ message: 'Sản phẩm không tồn tại.' });
        }
        if (Number(comic.isDigital) === 1) {
            return res.status(400).json({ message: 'Truyện Online không thể thêm vào giỏ hàng.' });
        }

        const stock = Number(comic.stockQuantity || 0);
        if (stock <= 0) {
            return res.status(409).json({ message: `Truyện "${comic.title}" hiện đã hết hàng.` });
        }

        const currentInCart = await cartModel.getCartItemQuantityRaw(userId, comicId);
        if (currentInCart + quantity > stock) {
            return res.status(409).json({
                message:
                    currentInCart > 0
                        ? `Kho chỉ còn ${stock} cuốn "${comic.title}" (giỏ hàng đã có ${currentInCart} cuốn).`
                        : `Kho chỉ còn ${stock} cuốn "${comic.title}".`,
            });
        }

        await cartModel.addToCartRaw(userId, comicId, quantity);        
        
        const rawCart = await cartModel.getCartByUserId(userId);
        const updatedCart = await enrichCartWithFlashSale(rawCart);
        
        res.json(updatedCart);
    } catch (error) {
        console.error('Add Cart Error:', error);
        res.status(500).json({ message: 'Lỗi thêm vào giỏ' });
    }
};

const updateQuantity = async (req, res) => {
    try {
        const userId = req.userId;
        const comicId = Number(req.body.comicId);
        const quantity = Number(req.body.quantity);

        if (!Number.isSafeInteger(comicId) || comicId <= 0 || !Number.isSafeInteger(quantity)) {
            return res.status(400).json({ message: 'Thông tin sản phẩm hoặc số lượng không hợp lệ.' });
        }

        if (quantity <= 0) {
            await cartModel.removeFromCartRaw(userId, comicId);
        } else {
            const comic = await cartModel.getComicStockRaw(comicId);
            if (!comic) {
                return res.status(404).json({ message: 'Sản phẩm không tồn tại.' });
            }
            if (Number(comic.isDigital) === 0) {
                const stock = Number(comic.stockQuantity || 0);
                if (stock <= 0) {
                    return res.status(409).json({ message: `Truyện "${comic.title}" hiện đã hết hàng.` });
                }
                if (quantity > stock) {
                    return res.status(409).json({ message: `Kho chỉ còn ${stock} cuốn "${comic.title}".` });
                }
            }

            await cartModel.updateQuantityRaw(userId, comicId, quantity);
        }

        const rawCart = await cartModel.getCartByUserId(userId);
        const updatedCart = await enrichCartWithFlashSale(rawCart);
        
        res.json(updatedCart);
    } catch (error) {
        console.error('Update Cart Error:', error);
        res.status(500).json({ message: 'Lỗi cập nhật giỏ hàng' });
    }
};

const removeFromCart = async (req, res) => {
    try {
        const userId = req.userId;
        const { comicId } = req.params;

        await cartModel.removeFromCartRaw(userId, comicId);
        
        const rawCart = await cartModel.getCartByUserId(userId);
        const updatedCart = await enrichCartWithFlashSale(rawCart);
        
        res.json(updatedCart);
    } catch (error) {
        console.error('Remove Cart Error:', error);
        res.status(500).json({ message: 'Lỗi xóa sản phẩm' });
    }
};

const clearCart = async (req, res) => {
    try {
        const userId = req.userId;
        await cartModel.clearCartRaw(userId);
        res.json({ message: 'Đã xóa giỏ hàng', cart: [] });
    } catch (error) {
        console.error('Clear Cart Error:', error);
        res.status(500).json({ message: 'Lỗi làm trống giỏ hàng' });
    }
};

module.exports = { getCart, addToCart, updateQuantity, removeFromCart, clearCart };
