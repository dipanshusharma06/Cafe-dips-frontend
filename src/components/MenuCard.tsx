import React, { useState } from 'react';
import { 
  Card, 
  CardMedia, 
  CardContent, 
  Typography, 
  Box, 
  Chip, 
  Button, 
  IconButton,
  Stack
} from "@mui/material";
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';

interface MenuItem {
  id: number;
  name: string;
  price: number;
  category: string;
  imageUrl?: string;
}

interface MenuCardProps {
  item: MenuItem;
  quantity: number; // Add this line
  onUpdateQuantity: (item: MenuItem, newQuantity: number) => void;
}

const MenuCard: React.FC<MenuCardProps> = ({ item, quantity, onUpdateQuantity }) => {

  const handleInitialAdd = () => onUpdateQuantity(item, 1);
  const handleIncrement = () => onUpdateQuantity(item, quantity + 1);
  const handleDecrement = () => onUpdateQuantity(item, quantity - 1);

  return (
    <Card 
      sx={{ 
        height: '100%', 
        display: 'flex', 
        flexDirection: 'column',
        borderRadius: 4, 
        transition: '0.3s',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        '&:hover': { boxShadow: '0 8px 24px rgba(0,0,0,0.15)' } 
      }}
    >
      <CardMedia
        component="img"
        height="180"
        image={item.imageUrl || 'https://via.placeholder.com/180?text=No+Image'}
        alt={item.name}
        sx={{ objectFit: 'cover' }}
      />
      <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', p: 2 }}>
        <Typography 
          variant="h6" 
          sx={{ fontWeight: 700, fontSize: '1.1rem', color: '#4e342e', mb: 1, height: '2.4em', overflow: 'hidden' }}
        >
          {item.name}
        </Typography>
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Chip 
            label={`$${item.price.toFixed(2)}`} 
            sx={{ bgcolor: '#e8f5e9', color: '#2e7d32', fontWeight: 'bold' }} 
          />
          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
            {item.category}
          </Typography>
        </Box>

        <Box sx={{ mt: 'auto' }}>
          {quantity === 0 ? (
            /* Show this when quantity is 0 */
            <Button 
              fullWidth
              variant="outlined" 
              onClick={handleInitialAdd}
              sx={{ 
                borderRadius: 2, 
                textTransform: 'none', 
                fontWeight: 'bold',
                color: '#4e342e',
                borderColor: '#4e342e',
                '&:hover': { borderColor: '#3e2723', bgcolor: 'rgba(78, 52, 46, 0.04)' }
              }}
            >
              Add to Cart
            </Button>
          ) : (
            /* Show this when quantity > 0 */
            <Stack 
              direction="row" 
              spacing={1} 
              sx={{ 
                alignItems: 'center', 
                justifyContent: 'space-between',
                bgcolor: '#f5f5f5',
                borderRadius: 2,
                p: 0.5
              }}
            >
              <IconButton size="small" onClick={handleDecrement} sx={{ color: '#4e342e' }}>
                <RemoveIcon fontSize="small" />
              </IconButton>
              
              <Typography sx={{ fontWeight: 'bold', color: '#4e342e' }}>
                {quantity}
              </Typography>
              
              <IconButton size="small" onClick={handleIncrement} sx={{ color: '#4e342e' }}>
                <AddIcon fontSize="small" />
              </IconButton>
            </Stack>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default MenuCard;