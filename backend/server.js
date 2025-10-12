require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Middleware to verify JWT token
const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token == null) return res.sendStatus(401); // No token

  try {
    const user = await jwt.verify(token, process.env.JWT_SECRET);
    req.user = user;
    next();
  } catch (err) {
    console.error('JWT Verification Error:', err);
    return res.sendStatus(403); // Invalid token
  }
};

// Middleware to check if user is admin
const authorizeAdmin = (req, res, next) => {
  if (!req.user || !req.user.isAdmin) {
    return res.status(403).json({ message: '접근 거부: 관리자 권한이 필요합니다.' });
  }
  next();
};

// User Registration
app.post('/api/register', async (req, res) => {
  const { email, password, name } = req.body;

  if (!email || !password || !name) {
    return res.status(400).json({ message: '필수 입력 필드를 모두 채워주세요.' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10); // Hash password with salt rounds = 10
    const [result] = await pool.execute(
      'INSERT INTO users (email, password, name, isAdmin) VALUES (?, ?, ?, ?)',
      [email, hashedPassword, name, 0] // Default isAdmin to 0 (false)
    );
    res.status(201).json({ message: '회원가입이 성공적으로 완료되었습니다.', userId: result.insertId });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: '이미 등록된 이메일입니다.' });
    }
    console.error('회원가입 중 오류 발생:', error);
    res.status(500).json({ message: '회원가입 중 서버 오류가 발생했습니다.', error: error.message });
  }
});

// User Login
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: '이메일과 비밀번호를 입력해주세요.' });
  }

  try {
    const [rows] = await pool.execute(
      'SELECT id, email, password, isAdmin FROM users WHERE email = ?',
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: '유효하지 않은 자격 증명입니다.' });
    }

    const user = rows[0];
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: '유효하지 않은 자격 증명입니다.' });
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user.id, email: user.email, isAdmin: user.isAdmin },
      process.env.JWT_SECRET,
      { expiresIn: '1h' } // Token expires in 1 hour
    );

    res.json({ message: '로그인 성공', token });

  } catch (error) {
    console.error('로그인 중 오류 발생:', error);
    res.status(500).json({ message: '로그인 중 서버 오류가 발생했습니다.', error: error.message });
  }
});

// Get user address
app.get('/api/user/address', authenticateToken, async (req, res) => {
  const userId = req.user.id;
  try {
    const [rows] = await pool.execute(
      'SELECT address FROM users WHERE id = ?',
      [userId]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: '사용자를 찾을 수 없습니다.' });
    }
    res.json({ address: rows[0].address || '' });
  } catch (error) {
    console.error('주소 조회 중 오류 발생:', error);
    res.status(500).json({ message: '주소 조회 중 서버 오류가 발생했습니다.', error: error.message });
  }
});

// Update user address
app.put('/api/user/address', authenticateToken, async (req, res) => {
  const userId = req.user.id;
  const { address } = req.body;

  if (typeof address !== 'string') {
    return res.status(400).json({ message: '주소는 문자열이어야 합니다.' });
  }

  try {
    const [result] = await pool.execute(
      'UPDATE users SET address = ? WHERE id = ?',
      [address, userId]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: '사용자를 찾을 수 없습니다.' });
    }
    res.json({ message: '주소가 성공적으로 업데이트되었습니다.' });
  } catch (error) {
    console.error('주소 업데이트 중 오류 발생:', error);
    res.status(500).json({ message: '주소 업데이트 중 서버 오류가 발생했습니다.', error: error.message });
  }
});

// Add Product (Admin only)
app.post('/api/products', authenticateToken, authorizeAdmin, async (req, res) => {
  const { name, price, image, category, gender, description, sizes, colors } = req.body;

  if (!name || !price) {
    return res.status(400).json({ message: '상품 이름과 가격은 필수입니다.' });
  }

  try {
    const [result] = await pool.execute(
      'INSERT INTO products (name, price, image, category, gender, description, sizes, colors) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [name, price, image, category, gender, description, JSON.stringify(sizes), JSON.stringify(colors)]
    );
    res.status(201).json({ message: '상품이 성공적으로 추가되었습니다.', productId: result.insertId });
  } catch (error) {
    console.error('상품 추가 중 오류 발생:', error);
    res.status(500).json({ message: '상품 추가 중 서버 오류가 발생했습니다.', error: error.message });
  }
});

// Get All Products (Accessible to all)
app.get('/api/products', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, name, price, image, category, gender, description, sizes, colors FROM products'
    );
    // Parse JSON fields if they are stored as strings
    const products = rows.map(product => {
      let parsedSizes = [];
      let parsedColors = [];
      try {
        parsedSizes = product.sizes ? JSON.parse(product.sizes) : [];
      } catch (e) {
        parsedSizes = (typeof product.sizes === 'string') ? product.sizes.split(',').map(s => s.trim()) : [];
      }
      try {
        parsedColors = product.colors ? JSON.parse(product.colors) : [];
      } catch (e) {
        parsedColors = (typeof product.colors === 'string') ? product.colors.split(',').map(c => c.trim()) : [];
      }
      return {
        ...product,
        sizes: parsedSizes,
        colors: parsedColors
      };
    });
    res.json(products);
  } catch (error) {
    console.error('상품 조회 중 오류 발생:', error);
    res.status(500).json({ message: '상품 조회 중 서버 오류가 발생했습니다.', error: error.message });
  }
});

// Get Product by ID (Accessible to all)
app.get('/api/products/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await pool.execute(
      'SELECT id, name, price, image, category, gender, description, sizes, colors FROM products WHERE id = ?',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: '상품을 찾을 수 없습니다.' });
    }

    const product = rows[0];
    let parsedSizes = [];
    let parsedColors = [];

    // Check if already an array (mysql2 might return JSON columns as arrays/objects directly)
    if (Array.isArray(product.sizes)) {
      parsedSizes = product.sizes;
    } else if (typeof product.sizes === 'string') {
      try {
        parsedSizes = JSON.parse(product.sizes);
      } catch (e) {
        parsedSizes = product.sizes.split(',').map(s => s.trim());
      }
    }

    if (Array.isArray(product.colors)) {
      parsedColors = product.colors;
    } else if (typeof product.colors === 'string') {
      try {
        parsedColors = JSON.parse(product.colors);
      } catch (e) {
        parsedColors = product.colors.split(',').map(c => c.trim());
      }
    }

    res.json({ ...product, sizes: parsedSizes, colors: parsedColors });
  } catch (error) {
    console.error('상품 상세 조회 중 오류 발생:', error);
    res.status(500).json({ message: '상품 상세 조회 중 서버 오류가 발생했습니다.', error: error.message });
  }
});

// Update Product (Admin only)
app.put('/api/products/:id', authenticateToken, authorizeAdmin, async (req, res) => {
  const { id } = req.params;
  const { name, price, image, category, gender, description, sizes, colors } = req.body;

  if (!name || !price) {
    return res.status(400).json({ message: '상품 이름과 가격은 필수입니다.' });
  }

  try {
    const [result] = await pool.execute(
      'UPDATE products SET name = ?, price = ?, image = ?, category = ?, gender = ?, description = ?, sizes = ?, colors = ? WHERE id = ?',
      [name, price, image, category, gender, description, JSON.stringify(sizes), JSON.stringify(colors), id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: '상품을 찾을 수 없습니다.' });
    }

    res.json({ message: '상품이 성공적으로 업데이트되었습니다.' });
  } catch (error) {
    console.error('상품 업데이트 중 오류 발생:', error);
    res.status(500).json({ message: '상품 업데이트 중 서버 오류가 발생했습니다.', error: error.message });
  }
});

// Delete Product (Admin only)
app.delete('/api/products/:id', authenticateToken, authorizeAdmin, async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await pool.execute(
      'DELETE FROM products WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: '상품을 찾을 수 없습니다.' });
    }

    res.json({ message: '상품이 성공적으로 삭제되었습니다.' });
  } catch (error) {
    console.error('상품 삭제 중 오류 발생:', error);
    res.status(500).json({ message: '상품 삭제 중 서버 오류가 발생했습니다.', error: error.message });
  }
});

// Add to Cart (Authenticated user only)
app.post('/api/cart', authenticateToken, async (req, res) => {
  const { product_id, quantity, size, color } = req.body;
  const user_id = req.user.id; // Authenticated user's ID

  if (!product_id || !quantity || quantity <= 0 || !size || !color) {
    return res.status(400).json({ message: '상품 ID, 수량, 사이즈, 색상을 모두 제공해야 합니다.' });
  }

  try {
    // Check if the specific product variant is already in the user's cart
    const [existingCartItem] = await pool.execute(
      'SELECT id, quantity FROM carts WHERE user_id = ? AND product_id = ? AND size = ? AND color = ?',
      [user_id, product_id, size, color]
    );

    if (existingCartItem.length > 0) {
      // If exists, update the quantity
      const newQuantity = existingCartItem[0].quantity + quantity;
      await pool.execute(
        'UPDATE carts SET quantity = ? WHERE id = ?',
        [newQuantity, existingCartItem[0].id]
      );
      res.json({ message: '장바구니에 상품 수량이 업데이트되었습니다.', cartItemId: existingCartItem[0].id });
    } else {
      // If not exists, add new item to cart
      const [result] = await pool.execute(
        'INSERT INTO carts (user_id, product_id, quantity, size, color) VALUES (?, ?, ?, ?, ?)',
        [user_id, product_id, quantity, size, color]
      );
      res.status(201).json({ message: '상품이 장바구니에 추가되었습니다.', cartItemId: result.insertId });
    }
  } catch (error) {
    console.error('장바구니에 상품 추가/업데이트 중 오류 발생:', error);
    res.status(500).json({ message: '장바구니 처리 중 서버 오류가 발생했습니다.', error: error.message });
  }
});

// View Cart (Authenticated user only)
app.get('/api/cart', authenticateToken, async (req, res) => {
  const user_id = req.user.id;

  try {
    const [cartItems] = await pool.execute(
      `SELECT 
        c.id as cartItemId, 
        c.product_id, 
        c.quantity, 
        c.size, 
        c.color, 
        p.name as productName, 
        p.price, 
        p.image
       FROM carts c
       JOIN products p ON c.product_id = p.id
       WHERE c.user_id = ?`,
      [user_id]
    );

    res.json(cartItems);
  } catch (error) {
    console.error('장바구니 조회 중 오류 발생:', error);
    res.status(500).json({ message: '장바구니 조회 중 서버 오류가 발생했습니다.', error: error.message });
  }
});

// Update Cart Quantity (Authenticated user only)
app.put('/api/cart/:id', authenticateToken, async (req, res) => {
  const { id } = req.params; // cartItemId
  const { quantity } = req.body;
  const user_id = req.user.id;

  if (!quantity || quantity <= 0) {
    return res.status(400).json({ message: '유효한 수량을 제공해야 합니다.' });
  }

  try {
    const [result] = await pool.execute(
      'UPDATE carts SET quantity = ? WHERE id = ? AND user_id = ?',
      [quantity, id, user_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: '장바구니 항목을 찾을 수 없거나 권한이 없습니다.' });
    }

    res.json({ message: '장바구니 수량이 성공적으로 업데이트되었습니다.' });
  } catch (error) {
    console.error('장바구니 수량 업데이트 중 오류 발생:', error);
    res.status(500).json({ message: '장바구니 수량 업데이트 중 서버 오류가 발생했습니다.', error: error.message });
  }
});

// Remove from Cart (Authenticated user only)
app.delete('/api/cart/:id', authenticateToken, async (req, res) => {
  const { id } = req.params; // cartItemId
  const user_id = req.user.id;

  try {
    const [result] = await pool.execute(
      'DELETE FROM carts WHERE id = ? AND user_id = ?',
      [id, user_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: '장바구니 항목을 찾을 수 없거나 권한이 없습니다.' });
    }

    res.json({ message: '장바구니에서 상품이 성공적으로 삭제되었습니다.' });
  } catch (error) {
    console.error('장바구니에서 상품 삭제 중 오류 발생:', error);
    res.status(500).json({ message: '장바구니에서 상품 삭제 중 서버 오류가 발생했습니다.', error: error.message });
  }
});

// Create Order (Authenticated user only)
app.post('/api/orders', authenticateToken, async (req, res) => {
  const user_id = req.user.id;

  try {
    // 1. Get cart items for the user
    const [cartItems] = await pool.execute(
      `SELECT 
        c.product_id, 
        c.quantity, 
        p.price
       FROM carts c
       JOIN products p ON c.product_id = p.id
       WHERE c.user_id = ?`,
      [user_id]
    );

    if (cartItems.length === 0) {
      return res.status(400).json({ message: '장바구니가 비어있습니다.' });
    }

    // Calculate total price
    const total_price = cartItems.reduce((sum, item) => sum + parseFloat(item.price) * item.quantity, 0);

    // Start a transaction
    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      // 2. Create the order in the orders table
      const [orderResult] = await connection.execute(
        'INSERT INTO orders (userId, total) VALUES (?, ?)',
        [user_id, total_price]
      );
      const order_id = orderResult.insertId;

      // 3. Move cart items to order_items table
      for (const item of cartItems) {
        await connection.execute(
          'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
          [order_id, item.product_id, item.quantity, item.price]
        );
      }

      // 4. Clear the user's cart
      await connection.execute(
        'DELETE FROM carts WHERE user_id = ?',
        [user_id]
      );

      await connection.commit();
      res.status(201).json({ message: '주문이 성공적으로 생성되었습니다.', orderId: order_id });

    } catch (transactionError) {
      await connection.rollback();
      throw transactionError; // Re-throw to be caught by outer catch
    } finally {
      connection.release();
    }

  } catch (error) {
    console.error('주문 생성 중 오류 발생:', error);
    res.status(500).json({ message: '주문 생성 중 서버 오류가 발생했습니다.', error: error.message });
  }
});

// View Order History (Authenticated user only)
app.get('/api/orders', authenticateToken, async (req, res) => {
  const user_id = req.user.id;

  try {
    const [orders] = await pool.execute(
      'SELECT id, userId, date, total FROM orders WHERE userId = ? ORDER BY date DESC',
      [user_id]
    );

    const ordersWithItems = [];
    for (const order of orders) {
      const [items] = await pool.execute(
        `SELECT 
          oi.product_id, 
          oi.quantity, 
          oi.price, 
          p.name as productName, 
          p.image
         FROM order_items oi
         JOIN products p ON oi.product_id = p.id
         WHERE oi.order_id = ?`,
        [order.id]
      );
      ordersWithItems.push({ ...order, items });
    }

    res.json(ordersWithItems);
  } catch (error) {
    console.error('주문 내역 조회 중 오류 발생:', error);
    res.status(500).json({ message: '주문 내역 조회 중 서버 오류가 발생했습니다.', error: error.message });
  }
});

// Update Order Status (Admin only)
app.put('/api/orders/:id/status', authenticateToken, authorizeAdmin, async (req, res) => {
  const { id } = req.params; // orderId
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ message: '업데이트할 주문 상태를 제공해야 합니다.' });
  }

  // Optional: Validate status against allowed values (e.g., 'pending', 'completed', 'shipped', etc.)
  // For now, we'll allow any string, but in a real app, this should be validated.

  try {
    const [result] = await pool.execute(
      'UPDATE orders SET status = ? WHERE id = ?',
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: '주문을 찾을 수 없습니다.' });
    }

    res.json({ message: '주문 상태가 성공적으로 업데이트되었습니다.' });
  } catch (error) {
    console.error('주문 상태 업데이트 중 오류 발생:', error);
    res.status(500).json({ message: '주문 상태 업데이트 중 서버 오류가 발생했습니다.', error: error.message });
  }
});

// Add Review (Authenticated user only)
app.post('/api/reviews', authenticateToken, async (req, res) => {
  const { productId, rating, comment } = req.body;
  const userId = req.user.id;
  const userName = req.user.email.split('@')[0]; // Use part of email as username

  if (!productId || !rating || !comment) {
    return res.status(400).json({ message: '상품 ID, 평점, 리뷰 내용을 모두 제공해야 합니다.' });
  }
  if (rating < 1 || rating > 5) {
    return res.status(400).json({ message: '평점은 1에서 5 사이여야 합니다.' });
  }

  try {
    const [result] = await pool.execute(
      'INSERT INTO reviews (productId, userId, userName, rating, comment) VALUES (?, ?, ?, ?, ?)',
      [productId, userId, userName, rating, comment]
    );
    res.status(201).json({ message: '리뷰가 성공적으로 작성되었습니다.', reviewId: result.insertId });
  } catch (error) {
    console.error('리뷰 작성 중 오류 발생:', error);
    res.status(500).json({ message: '리뷰 작성 중 서버 오류가 발생했습니다.', error: error.message });
  }
});

// View Product Reviews (Accessible to all)
app.get('/api/reviews', async (req, res) => {
  const { productId } = req.query;

  if (!productId) {
    return res.status(400).json({ message: '상품 ID를 제공해야 합니다.' });
  }

  try {
    const [reviews] = await pool.execute(
      'SELECT id, productId, userId, userName, rating, comment, createdAt FROM reviews WHERE productId = ? ORDER BY createdAt DESC',
      [productId]
    );
    res.json(reviews);
  } catch (error) {
    console.error('상품 리뷰 조회 중 오류 발생:', error);
    res.status(500).json({ message: '상품 리뷰 조회 중 서버 오류가 발생했습니다.', error: error.message });
  }
});

// Delete Review (Admin only)
app.delete('/api/reviews/:id', authenticateToken, authorizeAdmin, async (req, res) => {
  const { id } = req.params; // reviewId

  try {
    const [result] = await pool.execute(
      'DELETE FROM reviews WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: '리뷰를 찾을 수 없습니다.' });
    }

    res.json({ message: '리뷰가 성공적으로 삭제되었습니다.' });
  } catch (error) {
    console.error('리뷰 삭제 중 오류 발생:', error);
    res.status(500).json({ message: '리뷰 삭제 중 서버 오류가 발생했습니다.', error: error.message });
  }
});

// Add to Wishlist (Authenticated user only, requires size and color)
app.post('/api/wishlist', authenticateToken, async (req, res) => {
  const { productId, size, color } = req.body;
  const userId = req.user.id;

  if (!productId || !size || !color) {
    return res.status(400).json({ message: '상품 ID, 사이즈, 색상을 모두 제공해야 합니다.' });
  }

  try {
    // Create a unique identifier for the wishlist item
    const wishlistItemId = `${userId}-${productId}-${size}-${color}`;

    // Check if the item already exists in the wishlist
    const [existingItem] = await pool.execute(
      'SELECT id FROM wishlists WHERE wishlistItemId = ?',
      [wishlistItemId]
    );

    if (existingItem.length > 0) {
      return res.status(409).json({ message: '이미 위시리스트에 있는 상품입니다.' });
    }

    const [result] = await pool.execute(
      'INSERT INTO wishlists (userId, productId, size, color, wishlistItemId) VALUES (?, ?, ?, ?, ?)',
      [userId, productId, size, color, wishlistItemId]
    );
    res.status(201).json({ message: '상품이 위시리스트에 추가되었습니다.', wishlistItemId: result.insertId });
  } catch (error) {
    console.error('위시리스트에 상품 추가 중 오류 발생:', error);
    res.status(500).json({ message: '위시리스트 처리 중 서버 오류가 발생했습니다.', error: error.message });
  }
});

// Remove from Wishlist (Authenticated user only)
app.delete('/api/wishlist/:id', authenticateToken, async (req, res) => {
  const { id } = req.params; // wishlistItem ID (from DB, not wishlistItemId string)
  const userId = req.user.id;

  try {
    const [result] = await pool.execute(
      'DELETE FROM wishlists WHERE id = ? AND userId = ?',
      [id, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: '위시리스트 항목을 찾을 수 없거나 권한이 없습니다.' });
    }

    res.json({ message: '위시리스트에서 상품이 성공적으로 삭제되었습니다.' });
  } catch (error) {
    console.error('위시리스트에서 상품 삭제 중 오류 발생:', error);
    res.status(500).json({ message: '위시리스트에서 상품 삭제 중 서버 오류가 발생했습니다.', error: error.message });
  }
});

// View Wishlist (Authenticated user only)
app.get('/api/wishlist', authenticateToken, async (req, res) => {
  const userId = req.user.id;

  try {
    const [wishlistItems] = await pool.execute(
      `SELECT 
        w.id as wishlistItemDbId, 
        w.productId, 
        w.size, 
        w.color, 
        p.name as productName, 
        p.price, 
        p.image
       FROM wishlists w
       JOIN products p ON w.productId = p.id
       WHERE w.userId = ?`,
      [userId]
    );

    res.json(wishlistItems);
  } catch (error) {
    console.error('위시리스트 조회 중 오류 발생:', error);
    res.status(500).json({ message: '위시리스트 조회 중 서버 오류가 발생했습니다.', error: error.message });
  }
});

// Test DB connection
app.get('/api/test-db', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.execute('SELECT 1 + 1 AS solution');
    connection.release();
    res.json({ message: '데이터베이스가 성공적으로 연결되었습니다!', solution: rows[0].solution });
  } catch (error) {
    console.error('데이터베이스 연결 오류:', error);
    res.status(500).json({ message: '데이터베이스 연결에 실패했습니다.', error: error.message });
  }
});

app.get('/', (req, res) => {
  res.send('단국 쇼핑몰 백엔드 API');
});

app.listen(port, () => {
  console.log(`서버가 ${port}번 포트에서 실행 중입니다.`);
});