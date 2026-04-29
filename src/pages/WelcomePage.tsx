import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import api from '../api';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Container,
  Tabs,
  Tab,
  Box,
  CircularProgress,
  Fade
} from "@mui/material";
// Import Grid directly to fix the "No overload matches" error
import Grid from '@mui/material/Grid'; 
import LogoutIcon from '@mui/icons-material/Logout';
import LocalCafeIcon from '@mui/icons-material/LocalCafe';
import MenuCard from '../components/MenuCard'; // Ensure path is correct

interface MenuItem {
  id: number;
  name: string;
  price: number;
  category: string;
  imageUrl?: string;
}

interface WelcomeProps {
  setIsAuthenticated: (value: boolean) => void;
}

interface CartItem extends MenuItem {
  quantity: number;
}

const CATEGORIES = ["Coffee", "Mocktails", "Dessert", "Sandwiches", "Burgers", "Pizza"];

// ... imports and interfaces remain the same

const WelcomePage: React.FC<WelcomeProps> = ({ setIsAuthenticated }) => {
  const navigate = useNavigate();
  const [menuData, setMenuData] = useState<Record<string, MenuItem[]>>({});
  const [loading, setLoading] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const currentCategory = CATEGORIES[tabValue];

  useEffect(() => {
  const currentCategory = CATEGORIES[tabValue];
  fetchCategoryItems(currentCategory);
}, [tabValue, CATEGORIES]);

  const handleLogout = async () => {
    try {
      // Use your 'api' instance to ensure the session is cleared on the backend
      await api.post("/logout"); 
    } catch (err) {
      console.error("Logout failed", err);
    } finally {
      // Always clear local state and storage regardless of API success
      setIsAuthenticated(false);
      localStorage.removeItem('cafe_cart'); 
      // Redirect to login
      navigate("/");
    }
  };

  // 1. Initialize Cart from LocalStorage so refresh doesn't wipe it
  const [cart, setCart] = useState<Record<number, CartItem>>(() => {
    const savedCart = localStorage.getItem('cafe_cart');
    return savedCart ? JSON.parse(savedCart) : {};
  });

  // 2. Save to LocalStorage whenever cart changes
  useEffect(() => {
    localStorage.setItem('cafe_cart', JSON.stringify(cart));
  }, [cart]);

  const handleUpdateCart = (item: MenuItem, newQuantity: number) => {
    setCart((prevCart) => {
      const updatedCart = { ...prevCart };
      if (newQuantity <= 0) {
        delete updatedCart[item.id];
      } else {
        updatedCart[item.id] = { ...item, quantity: newQuantity };
      }
      return updatedCart;
    });
  };

  const handlePlaceOrder = async () => {
  const orderItems = Object.values(cart).map(item => ({
    cafeItemId: item.id,
    quantity: item.quantity
  }));

  if (orderItems.length === 0) return;

  try {
    // 1. Kick the API
    const response = await api.post('/order', { items: orderItems });
    
    // 2. Clear local cart
    setCart({});
    localStorage.removeItem('cafe_cart');

    // 3. Redirect to Order Success page with the API data
    navigate("/order-success", { state: { orderDetails: response.data } });
  } catch (err) {
    console.error("Order failed", err);
    alert("Failed to place order.");
  }
};

  const fetchCategoryItems = useCallback(async (category: string) => {
  // 1. Check if we already have this data in our local state (Cache)
  if (menuData[category]) {
    setLoading(false); // Ensure loader is off so items appear
    return;
  }

  // 2. If not in cache, start loading and fetch from server
  setLoading(true);
  try {
    const response = await api.get(`/cafe`, {
      params: { category: category.toLowerCase() }
    });

    // 3. Store the result in our menuData object
    setMenuData(prev => ({
      ...prev,
      [category]: response.data
    }));
  } catch (err) {
    console.error(`Failed to fetch items for ${category}:`, err);
    // Optional: show a notification to the user here
  } finally {
    // 4. Always turn off the loader
    setLoading(false);
  }
}, [menuData]); // Dependencies: updates when menuData changes

  return (
    <Box sx={{ flexGrow: 1, bgcolor: '#fafafa', minHeight: '100vh', pb: 10 }}>
      <AppBar position="sticky" sx={{ backgroundColor: '#4e342e', zIndex: (theme) => theme.zIndex.drawer + 1 }}>
        <Toolbar>
          <LocalCafeIcon sx={{ mr: 2 }} />
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700 }}>CAFE DIPS</Typography>
          <Button color="inherit" onClick={handleLogout} startIcon={<LogoutIcon />}>Logout</Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth={false} sx={{ mt: 4, mb: 4, px: { xs: 2, md: 6 } }}>
        {/* ... Headers and Tabs remain the same ... */}
        <Box sx={{ mb: 4, textAlign: 'left' }}>
          <Typography variant="h4" sx={{ color: '#4e342e', fontWeight: 800 }}>Welcome back!</Typography>
          <Typography variant="body1" color="text.secondary">Browse our full menu below.</Typography>
        </Box>

        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 4 }}>
          <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} variant="scrollable">
            {CATEGORIES.map((cat) => <Tab key={cat} label={cat} sx={{ fontWeight: 'bold' }} />)}
          </Tabs>
        </Box>

        <Box sx={{ minHeight: 400 }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><CircularProgress sx={{ color: '#4e342e' }} /></Box>
          ) : (
            <Fade in={!loading}>
              <Box>
                <Grid container spacing={4}>
                  {menuData[currentCategory]?.map((item) => (
                    <Grid key={item.id} size={{ xs: 12, sm: 6, md: 4, lg: 3, xl: 2.4 }}>
                      <MenuCard 
                        item={item} 
                        quantity={cart[item.id]?.quantity || 0} 
                        onUpdateQuantity={handleUpdateCart} 
                      />
                    </Grid>
                  ))}
                </Grid>
              </Box>
            </Fade>
          )}
        </Box>
      </Container>

      {Object.values(cart).some(item => item.quantity > 0) && (
        <Box sx={{ 
          position: 'fixed', bottom: 30, left: '50%', transform: 'translateX(-50%)',
          width: '90%', maxWidth: '800px', bgcolor: '#4e342e', color: 'white',
          p: 2, borderRadius: '50px', display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', boxShadow: '0 10px 30px rgba(0,0,0,0.3)', zIndex: 2000
        }}>
          <Box sx={{ ml: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              ${Object.values(cart).reduce((sum, item) => sum + (item.price * item.quantity), 0).toFixed(2)}
            </Typography>
            <Typography variant="caption">
              {Object.values(cart).reduce((sum, item) => sum + item.quantity, 0)} Items
            </Typography>
          </Box>
          <Button 
            variant="contained" size="large" onClick={handlePlaceOrder}
            sx={{ bgcolor: 'white', color: '#4e342e', fontWeight: 800, borderRadius: '30px', px: 4, mr: 1, '&:hover': { bgcolor: '#f5f5f5' } }}
          >
            Place Order
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default WelcomePage;