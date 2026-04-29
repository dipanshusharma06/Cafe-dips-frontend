import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  Container, Typography, Box, Paper, Divider, 
  List, ListItem, ListItemText, Button, Card 
} from '@mui/material';
import { CheckCircleOutlined, ArrowBack } from '@mui/icons-material';

const OrderPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { orderDetails } = location.state || {}; 

  if (!orderDetails) {
    return (
      <Container sx={{ textAlign: 'center', mt: 10 }}>
        <Typography variant="h5">No order details found.</Typography>
        <Button onClick={() => navigate('/welcome')}>Go Back to Menu</Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <Paper elevation={3} sx={{ p: 4, borderRadius: 4, textAlign: 'center' }}>
        <CheckCircleOutlined sx={{ fontSize: 60, color: '#2e7d32', mb: 2 }} />
        <Typography variant="h4" sx={{ fontWeight: 800, color: '#4e342e', mb: 1 }}>
          Order Confirmed!
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          {/* Defaulting to 'Guest' as AppUser might not be in the direct response */}
          Thank you! Your order has been placed successfully.
        </Typography>

        <Card variant="outlined" sx={{ mb: 4, textAlign: 'left', p: 2, bgcolor: '#fafafa' }}>
          {/* 1. Updated to orderId */}
          <Typography variant="subtitle2" color="text.secondary">Order ID: #{orderDetails.orderId}</Typography>
          <Typography variant="subtitle2" color="text.secondary">
            {/* 2. Updated to orderTime */}
            Placed on: {new Date(orderDetails.orderTime).toLocaleString()}
          </Typography>
          
          <Divider sx={{ my: 2 }} />
          
          <Typography variant="h6" sx={{ mb: 1, fontWeight: 700 }}>Summary</Typography>
          <List disablePadding>
            {/* 3. Updated to orderItemList and nested cafeItem properties */}
            {orderDetails.orderItemList?.map((item: any) => (
              <ListItem key={item.orderItemId} sx={{ px: 0 }}>
                <ListItemText 
                  primary={item.cafeItem.name} 
                  secondary={`Quantity: ${item.quantity}`} 
                />
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  ${(item.cafeItem.price * item.quantity).toFixed(2)}
                </Typography>
              </ListItem>
            ))}
          </List>
          
          <Divider sx={{ my: 2 }} />
          
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="h6">Total Paid</Typography>
            <Typography variant="h6" color="primary" sx={{ fontWeight: 800 }}>
              ${orderDetails.totalPrice?.toFixed(2)}
            </Typography>
          </Box>
        </Card>

        <Button 
          fullWidth 
          variant="contained" 
          startIcon={<ArrowBack />}
          onClick={() => navigate('/welcome')}
          sx={{ 
            bgcolor: '#4e342e', 
            py: 1.5, 
            borderRadius: 3,
            '&:hover': { bgcolor: '#3e2723' }
          }}
        >
          Go Back to Menu
        </Button>
      </Paper>
    </Container>
  );
};

export default OrderPage;