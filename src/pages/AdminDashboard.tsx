import React, { useState, useEffect } from 'react';
import { 
  Container, Typography, Box, Grid, Paper, Table, TableBody, 
  TableCell, TableContainer, TableHead, TableRow, Button, 
  IconButton, Card, TextField, Dialog, DialogTitle, 
  DialogContent, DialogActions, Fab, CircularProgress 
} from '@mui/material';
import { Delete, Edit, Add, ShoppingBasket, AttachMoney, Inventory } from '@mui/icons-material';
import api from '../api'; // Your axios instance
import Cookies from 'js-cookie';
import LogoutIcon from '@mui/icons-material/Logout';


interface AdminDashboardProps {
  setIsAuthenticated: React.Dispatch<React.SetStateAction<boolean>>;
  setUserRoles: React.Dispatch<React.SetStateAction<string[]>>;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ setIsAuthenticated, setUserRoles }) => {
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [openItemModal, setOpenItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [formData, setFormData] = useState({ name: '', price: '', imageUrl: '', category: '' });

  // 1. Fetch Data on Mount
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [ordersRes, itemsRes] = await Promise.all([
        api.get('/order'), // Get all orders
        api.get('/cafe/items')   // Get all items
      ]);
      setOrders(ordersRes.data);
      setItems(itemsRes.data);
      console.log(itemsRes.data);
    } catch (error) {
      console.error("Error fetching admin data", error);
    } finally {
      setLoading(false);
    }
  };

  // 2. Item CRUD Handlers
  const handleSaveItem = async () => {
    try {
      if (editingItem) {
        await api.put(`/api/item/${editingItem.id}`, formData);
      } else {
        await api.post('/api/item', formData);
      }
      setOpenItemModal(false);
      fetchData(); // Refresh list
    } catch (error) {
      alert("Failed to save item");
    }
  };

  const handleDeleteItem = async (id: number) => {
    if (window.confirm("Are you sure you want to delete this item?")) {
      try {
        await api.delete(`/api/item/${id}`);
        fetchData();
      } catch (error) {
        alert("Delete failed");
      }
    }
  };

  const openModal = (item: any = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({ name: item.name, price: item.price, imageUrl: item.imageUrl, category: item.category });
    } else {
      setEditingItem(null);
      setFormData({ name: '', price: '', imageUrl: '', category: '' });
    }
    setOpenItemModal(true);
  };

  // Calculate Today's Total
  const todayTotal = orders
    .filter((o: any) => new Date(o.orderTime).toDateString() === new Date().toDateString())
    .reduce((sum: number, o: any) => sum + o.totalPrice, 0);
  
  const handleLogout = () => {
    // 1. Remove the cookie
    Cookies.remove('auth_token');
    
    // 2. Reset global states
    setIsAuthenticated(false);
    setUserRoles([]);
    
    // 3. Navigation happens automatically because ProtectedRoute 
    // will detect isAuthenticated is now false.
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><CircularProgress /></Box>;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>

      {/* Header with Logout Button */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, color: '#4e342e' }}>
          Admin Dashboard
        </Typography>
        <Button color="inherit" onClick={handleLogout} startIcon={<LogoutIcon />}>Logout</Button>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <StatCard title="Today's Earnings" value={`$${todayTotal.toFixed(2)}`} icon={<AttachMoney />} color="#2e7d32" />
        <StatCard title="Total Orders" value={orders.length} icon={<ShoppingBasket />} color="#1976d2" />
        <StatCard title="Inventory Items" value={items.length} icon={<Inventory />} color="#ed6c02" />
      </Grid>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Button onClick={() => setActiveTab('orders')} sx={{ fontWeight: activeTab === 'orders' ? 700 : 400, color: activeTab === 'orders' ? '#4e342e' : 'grey' }}>Orders</Button>
        <Button onClick={() => setActiveTab('inventory')} sx={{ fontWeight: activeTab === 'inventory' ? 700 : 400, color: activeTab === 'inventory' ? '#4e342e' : 'grey' }}>Inventory</Button>
      </Box>

      {activeTab === 'orders' ? (
        <OrdersTable orders={orders} />
      ) : (
        <InventoryTable items={items} onEdit={openModal} onDelete={handleDeleteItem} />
      )}

      <Fab color="primary" sx={{ position: 'fixed', bottom: 30, right: 30, bgcolor: '#4e342e', '&:hover': { bgcolor: '#3e2723' } }} onClick={() => openModal()}>
        <Add />
      </Fab>

      <ItemDialog 
        open={openItemModal} 
        item={editingItem} 
        formData={formData}
        setFormData={setFormData}
        onClose={() => setOpenItemModal(false)} 
        onSave={handleSaveItem}
      />
    </Container>
  );
};

// --- TABLE COMPONENTS ---

const OrdersTable = ({ orders }: any) => (
  <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 3, border: '1px solid #eee' }}>
    <Table>
      <TableHead sx={{ bgcolor: '#fafafa' }}>
        <TableRow>
          <TableCell sx={{ fontWeight: 700 }}>ID</TableCell>
          <TableCell sx={{ fontWeight: 700 }}>Time</TableCell>
          <TableCell sx={{ fontWeight: 700 }}>Total Price</TableCell>
          <TableCell sx={{ fontWeight: 700 }}>Items Count</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {orders.map((order: any) => (
          <TableRow key={order.orderId}>
            <TableCell>#{order.orderId}</TableCell>
            <TableCell>{new Date(order.orderTime).toLocaleString()}</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>${order.totalPrice.toFixed(2)}</TableCell>
            <TableCell>{order.orderItemList?.length} items</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </TableContainer>
);

const InventoryTable = ({ items, onEdit, onDelete }: any) => (
  <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 3, border: '1px solid #eee' }}>
    <Table>
      <TableHead sx={{ bgcolor: '#fafafa' }}>
        <TableRow>
          <TableCell sx={{ fontWeight: 700 }}>Item</TableCell>
          <TableCell sx={{ fontWeight: 700 }}>Category</TableCell>
          <TableCell sx={{ fontWeight: 700 }}>Price</TableCell>
          <TableCell sx={{ fontWeight: 700 }} align="right">Actions</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {items.map((item: any) => (
          <TableRow key={item.id}>
            <TableCell>{item.name}</TableCell>
            <TableCell>{item.category}</TableCell>
            <TableCell>${item.price.toFixed(2)}</TableCell>
            <TableCell align="right">
              <IconButton onClick={() => onEdit(item)} size="small"><Edit /></IconButton>
              <IconButton onClick={() => onDelete(item.id)} color="error" size="small"><Delete /></IconButton>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </TableContainer>
);

const StatCard = ({ title, value, icon, color }: any) => (
  <Grid size={{ xs: 12, sm: 4 }}> {/* ✅ Use 'size' instead of item/xs/sm */}
    <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid #eee', display: 'flex', alignItems: 'center' }}>
      <Box sx={{ p: 1.5, borderRadius: 3, bgcolor: `${color}15`, color: color, mr: 2 }}>{icon}</Box>
      <Box>
        <Typography variant="body2" color="text.secondary">{title}</Typography>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>{value}</Typography>
      </Box>
    </Paper>
  </Grid>
);

const ItemDialog = ({ open, item, formData, setFormData, onClose, onSave }: any) => (
  <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
    <DialogTitle sx={{ fontWeight: 700 }}>{item ? 'Edit Item' : 'Add New Item'}</DialogTitle>
    <DialogContent>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
        <TextField label="Item Name" fullWidth value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
        <TextField label="Price" fullWidth type="number" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} />
        <TextField label="Image URL" fullWidth value={formData.imageUrl} onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })} />
        <TextField label="Category" fullWidth value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} />
      </Box>
    </DialogContent>
    <DialogActions sx={{ p: 3 }}>
      <Button onClick={onClose} color="inherit">Cancel</Button>
      <Button variant="contained" onClick={onSave} sx={{ bgcolor: '#4e342e', '&:hover': { bgcolor: '#3e2723' } }}>Save</Button>
    </DialogActions>
  </Dialog>
);

export default AdminDashboard;