import '@testing-library/jest-dom';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import PartModal from './PartModal';

describe('PartModal', () => {
  const mockOnClose = vi.fn();
  const mockOnSave = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does not render when isOpen is false', () => {
    render(<PartModal isOpen={false} onClose={mockOnClose} onSave={mockOnSave} />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('renders Add New Part title when part is not provided', () => {
    render(<PartModal isOpen={true} onClose={mockOnClose} onSave={mockOnSave} />);
    expect(screen.getByText('Add New Part')).toBeInTheDocument();
  });

  it('renders Edit Part title and pre-fills data when part is provided', () => {
    const part = { id: 1, name: 'Brake Pads', price: 1200, stockQuantity: 50 };
    render(<PartModal isOpen={true} onClose={mockOnClose} onSave={mockOnSave} part={part} />);
    
    expect(screen.getByText('Edit Part')).toBeInTheDocument();
    expect(screen.getByLabelText(/Part Name/i)).toHaveValue('Brake Pads');
    expect(screen.getByLabelText(/Price/i)).toHaveValue(1200);
    expect(screen.getByLabelText(/Stock Quantity/i)).toHaveValue(50);
  });

  it('calls onClose when Cancel button is clicked', () => {
    render(<PartModal isOpen={true} onClose={mockOnClose} onSave={mockOnSave} />);
    
    const cancelBtn = screen.getByText('Cancel');
    fireEvent.click(cancelBtn);
    
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('calls onSave with correct arguments when form is submitted', async () => {
    mockOnSave.mockResolvedValueOnce(true); // Simulate successful save
    
    render(<PartModal isOpen={true} onClose={mockOnClose} onSave={mockOnSave} />);
    
    // Fill out the form
    fireEvent.change(screen.getByLabelText(/Part Name/i), { target: { value: 'Oil Filter' } });
    fireEvent.change(screen.getByLabelText(/Price/i), { target: { value: '300' } });
    fireEvent.change(screen.getByLabelText(/Stock Quantity/i), { target: { value: '20' } });
    
    // Submit
    fireEvent.click(screen.getByText('Add Part'));
    
    await waitFor(() => {
      expect(mockOnSave).toHaveBeenCalledWith('Oil Filter', 300, 20, undefined);
    });
    
    // onClose should be called after successful save
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });
});
