import { z } from 'zod';

// ============================================================================
// Delivery Validation
// ============================================================================

export const deliverySchema = z.object({
  apartmentId: z.string().min(1, 'Apartment is required'),
  trackingNumber: z.string().min(3, 'Tracking number must be at least 3 characters'),
  orderNumber: z.string().optional(),
  sizeType: z.enum(['SMALL', 'MEDIUM', 'LARGE', 'EXTRA_LARGE'], {
    errorMap: () => ({ message: 'Invalid size type' })
  }),
  arrivalDate: z.coerce.date(),
  arrivalTime: z.string().regex(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:mm)'),
  notes: z.string().optional(),
});

export type DeliveryInput = z.infer<typeof deliverySchema>;

// ============================================================================
// Apartment Validation
// ============================================================================

const CEP_REGEX = /^\d{5}-?\d{3}$/;

export const apartmentSchema = z.object({
  number: z.string().min(1, 'Apartment number is required'),
  block: z.string().optional(),
  residentName: z.string().min(2, 'Resident name must be at least 2 characters').optional(),
  residentEmail: z.string().email('Invalid email address').optional().or(z.literal('')),
  residentPhone: z.string().regex(/^[\d\s\-\(\)\+]+$/, 'Invalid phone number').optional().or(z.literal('')),

  // Address fields for Smart Scan
  street: z.string().optional(),
  streetNumber: z.string().optional(),
  neighborhood: z.string().optional(),
  cep: z.string()
    .regex(CEP_REGEX, 'CEP inválido. Formato: 12345-678 ou 12345678')
    .transform((val) => {
      const digits = val.replace(/\D/g, '');
      return `${digits.slice(0, 5)}-${digits.slice(5)}`;
    })
    .optional()
    .or(z.literal('')),
  complement: z.string().optional(),
});

export type ApartmentInput = z.infer<typeof apartmentSchema>;

// ============================================================================
// Authentication Validation
// ============================================================================

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
  name: z.string().min(2, 'Name must be at least 2 characters'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

// ============================================================================
// Resident Validation
// ============================================================================

export const residentSchema = z.object({
  apartmentId: z.string().min(1, 'Apartment is required'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().regex(/^[\d\s\-\(\)\+]+$/, 'Invalid phone number').optional().or(z.literal('')),
  password: z.string().min(8, 'Password must be at least 8 characters').optional(),
});

export type ResidentInput = z.infer<typeof residentSchema>;

// ============================================================================
// Condominium Validation
// ============================================================================

export const condominiumSchema = z.object({
  name: z.string().min(2, 'Condominium name must be at least 2 characters'),
  address: z.string().optional(),
  phone: z.string().regex(/^[\d\s\-\(\)\+]+$/, 'Invalid phone number').optional().or(z.literal('')),
  adminEmail: z.string().email('Invalid admin email address'),
});

export type CondominiumInput = z.infer<typeof condominiumSchema>;

// ============================================================================
// Registration Validation (Admin & Resident specific)
// ============================================================================

export const adminRegisterSchema = z.object({
  condominiumName: z.string().min(3, 'Nome do condomínio deve ter no mínimo 3 caracteres'),
  adminName: z.string().min(3, 'Nome do administrador deve ter no mínimo 3 caracteres'),
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
});

export type AdminRegisterInput = z.infer<typeof adminRegisterSchema>;

export const residentRegisterSchema = z.object({
  name: z.string().min(3, 'Nome deve ter no mínimo 3 caracteres'),
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
  phone: z.string().min(10, 'Telefone inválido'),
  // For MVP: manual entry or future implementation of condo selection
  condominiumId: z.string().optional(),
  apartmentBlock: z.string().optional(),
  apartmentNumber: z.string().optional(),
});

export type ResidentRegisterInput = z.infer<typeof residentRegisterSchema>;

// ============================================================================
// QR Code Validation
// ============================================================================

export const qrCodeValidationSchema = z.object({
  qrCode: z.string().min(1, 'QR code is required'),
});

export type QRCodeValidationInput = z.infer<typeof qrCodeValidationSchema>;

// ============================================================================
// Delivery Confirmation Validation
// ============================================================================

export const deliveryConfirmationSchema = z.object({
  deliveryId: z.string().min(1, 'Delivery ID is required'),
  qrCode: z.string().min(1, 'QR code is required'),
  digitalSignature: z.string().optional(),
});

export type DeliveryConfirmationInput = z.infer<typeof deliveryConfirmationSchema>;
