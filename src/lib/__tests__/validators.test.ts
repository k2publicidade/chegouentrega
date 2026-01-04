/**
 * Tests for Zod Validators
 * CRITICIDADE: ALTA - Data validation and input sanitization
 *
 * Validadores garantem que dados de entrada estão corretos antes de serem processados
 * Protegem contra dados inválidos e ataques via input malicioso
 */

import {
  deliverySchema,
  apartmentSchema,
  loginSchema,
  registerSchema,
  residentSchema,
  condominiumSchema,
  qrCodeValidationSchema,
  deliveryConfirmationSchema,
} from '@/lib/validators'
import { z } from 'zod'

describe('Zod Validators', () => {
  describe('deliverySchema', () => {
    const validDelivery = {
      apartmentId: 'apt-123',
      trackingNumber: 'BR123456789',
      sizeType: 'MEDIUM',
      arrivalDate: new Date('2026-01-05'),
      arrivalTime: '14:30',
    }

    it('deve aceitar entrega válida', () => {
      const result = deliverySchema.parse(validDelivery)
      expect(result).toBeDefined()
      expect(result.trackingNumber).toBe('BR123456789')
    })

    it('deve rejeitar sem apartmentId', () => {
      const invalid = { ...validDelivery, apartmentId: '' }
      expect(() => deliverySchema.parse(invalid)).toThrow()
    })

    it('deve rejeitar tracking number curto', () => {
      const invalid = { ...validDelivery, trackingNumber: 'BR' }
      expect(() => deliverySchema.parse(invalid)).toThrow()
    })

    it('deve aceitar tamanhos válidos', () => {
      const sizes = ['SMALL', 'MEDIUM', 'LARGE', 'EXTRA_LARGE']
      sizes.forEach(size => {
        const delivery = { ...validDelivery, sizeType: size as any }
        expect(() => deliverySchema.parse(delivery)).not.toThrow()
      })
    })

    it('deve rejeitar tamanho inválido', () => {
      const invalid = { ...validDelivery, sizeType: 'HUGE' }
      expect(() => deliverySchema.parse(invalid)).toThrow()
    })

    it('deve validar formato de hora (HH:mm)', () => {
      // Valid times
      expect(() => deliverySchema.parse({ ...validDelivery, arrivalTime: '00:00' })).not.toThrow()
      expect(() => deliverySchema.parse({ ...validDelivery, arrivalTime: '23:59' })).not.toThrow()

      // Invalid times
      expect(() => deliverySchema.parse({ ...validDelivery, arrivalTime: '24:00' })).toThrow()
      expect(() => deliverySchema.parse({ ...validDelivery, arrivalTime: '14:60' })).toThrow()
      expect(() => deliverySchema.parse({ ...validDelivery, arrivalTime: 'invalid' })).toThrow()
    })

    it('deve aceitar orderNumber e notes opcionais', () => {
      const delivery = {
        ...validDelivery,
        orderNumber: 'ORDER-123',
        notes: 'Leave at door',
      }
      const result = deliverySchema.parse(delivery)
      expect(result.orderNumber).toBe('ORDER-123')
      expect(result.notes).toBe('Leave at door')
    })
  })

  describe('apartmentSchema', () => {
    const validApartment = {
      number: '101',
      block: 'A',
      residentName: 'João Silva',
      residentEmail: 'joao@example.com',
    }

    it('deve aceitar apartamento válido', () => {
      const result = apartmentSchema.parse(validApartment)
      expect(result).toBeDefined()
      expect(result.number).toBe('101')
    })

    it('deve rejeitar sem número de apartamento', () => {
      const invalid = { ...validApartment, number: '' }
      expect(() => apartmentSchema.parse(invalid)).toThrow()
    })

    it('deve aceitar email válido', () => {
      const result = apartmentSchema.parse(validApartment)
      expect(result.residentEmail).toBe('joao@example.com')
    })

    it('deve rejeitar email inválido', () => {
      const invalid = { ...validApartment, residentEmail: 'invalid-email' }
      expect(() => apartmentSchema.parse(invalid)).toThrow()
    })

    it('deve aceitar email vazio como string literal', () => {
      const apartment = { ...validApartment, residentEmail: '' }
      const result = apartmentSchema.parse(apartment)
      expect(result.residentEmail).toBe('')
    })

    it('deve validar formato de CEP', () => {
      // Valid CEP formats
      expect(() =>
        apartmentSchema.parse({ ...validApartment, cep: '12345-678' })
      ).not.toThrow()
      expect(() =>
        apartmentSchema.parse({ ...validApartment, cep: '12345678' })
      ).not.toThrow()

      // Invalid CEP
      expect(() =>
        apartmentSchema.parse({ ...validApartment, cep: '123' })
      ).toThrow()
    })

    it('deve transformar CEP para formato padrão', () => {
      const result = apartmentSchema.parse({ ...validApartment, cep: '12345678' })
      expect(result.cep).toBe('12345-678')
    })

    it('deve validar número de telefone', () => {
      // Valid phone formats
      expect(() =>
        apartmentSchema.parse({ ...validApartment, residentPhone: '(11) 98765-4321' })
      ).not.toThrow()
      expect(() =>
        apartmentSchema.parse({ ...validApartment, residentPhone: '+55 11 98765-4321' })
      ).not.toThrow()

      // Invalid phone
      expect(() =>
        apartmentSchema.parse({ ...validApartment, residentPhone: 'abc' })
      ).toThrow()
    })
  })

  describe('loginSchema', () => {
    const validLogin = {
      email: 'user@example.com',
      password: 'senha123',
    }

    it('deve aceitar login válido', () => {
      const result = loginSchema.parse(validLogin)
      expect(result.email).toBe('user@example.com')
    })

    it('deve rejeitar email inválido', () => {
      const invalid = { ...validLogin, email: 'invalid' }
      expect(() => loginSchema.parse(invalid)).toThrow()
    })

    it('deve rejeitar senha curta', () => {
      const invalid = { ...validLogin, password: '123' }
      expect(() => loginSchema.parse(invalid)).toThrow()
    })

    it('deve aceitar senha com 6+ caracteres', () => {
      const login = { ...validLogin, password: '123456' }
      expect(() => loginSchema.parse(login)).not.toThrow()
    })
  })

  describe('registerSchema', () => {
    const validRegister = {
      email: 'newuser@example.com',
      password: 'senha123456',
      confirmPassword: 'senha123456',
      name: 'João Silva',
    }

    it('deve aceitar registro válido', () => {
      const result = registerSchema.parse(validRegister)
      expect(result.email).toBe('newuser@example.com')
    })

    it('deve rejeitar senhas não correspondentes', () => {
      const invalid = { ...validRegister, confirmPassword: 'diferente' }
      expect(() => registerSchema.parse(invalid)).toThrow()
    })

    it('deve rejeitar nome curto', () => {
      const invalid = { ...validRegister, name: 'J' }
      expect(() => registerSchema.parse(invalid)).toThrow()
    })

    it('deve rejeitar senha curta', () => {
      const invalid = {
        ...validRegister,
        password: '12345',
        confirmPassword: '12345',
      }
      expect(() => registerSchema.parse(invalid)).toThrow()
    })
  })

  describe('residentSchema', () => {
    const validResident = {
      apartmentId: 'apt-123',
      name: 'Maria Santos',
      email: 'maria@example.com',
      phone: '(11) 98765-4321',
    }

    it('deve aceitar residente válido', () => {
      const result = residentSchema.parse(validResident)
      expect(result.name).toBe('Maria Santos')
    })

    it('deve rejeitar sem apartmentId', () => {
      const invalid = { ...validResident, apartmentId: '' }
      expect(() => residentSchema.parse(invalid)).toThrow()
    })

    it('deve rejeitar email inválido', () => {
      const invalid = { ...validResident, email: 'invalid' }
      expect(() => residentSchema.parse(invalid)).toThrow()
    })

    it('deve aceitar password opcional', () => {
      const resident = { ...validResident, password: 'senha123456' }
      expect(() => residentSchema.parse(resident)).not.toThrow()
    })
  })

  describe('condominiumSchema', () => {
    const validCondominium = {
      name: 'Condomínio Premium',
      address: 'Rua das Flores, 123',
      phone: '(11) 3456-7890',
      adminEmail: 'admin@example.com',
    }

    it('deve aceitar condomínio válido', () => {
      const result = condominiumSchema.parse(validCondominium)
      expect(result.name).toBe('Condomínio Premium')
    })

    it('deve rejeitar nome curto', () => {
      const invalid = { ...validCondominium, name: 'C' }
      expect(() => condominiumSchema.parse(invalid)).toThrow()
    })

    it('deve rejeitar email de admin inválido', () => {
      const invalid = { ...validCondominium, adminEmail: 'invalid' }
      expect(() => condominiumSchema.parse(invalid)).toThrow()
    })

    it('deve aceitar campos opcionais vazios', () => {
      const minimal = {
        name: 'Condomínio XYZ',
        adminEmail: 'admin@example.com',
      }
      expect(() => condominiumSchema.parse(minimal)).not.toThrow()
    })
  })

  describe('qrCodeValidationSchema', () => {
    it('deve aceitar QR code válido', () => {
      const result = qrCodeValidationSchema.parse({ qrCode: 'CT-abc123def456' })
      expect(result.qrCode).toBe('CT-abc123def456')
    })

    it('deve rejeitar QR code vazio', () => {
      expect(() => qrCodeValidationSchema.parse({ qrCode: '' })).toThrow()
    })
  })

  describe('deliveryConfirmationSchema', () => {
    const validConfirmation = {
      deliveryId: 'delivery-123',
      qrCode: 'CT-abc123def456',
      digitalSignature: 'signature-data',
    }

    it('deve aceitar confirmação válida', () => {
      const result = deliveryConfirmationSchema.parse(validConfirmation)
      expect(result.deliveryId).toBe('delivery-123')
    })

    it('deve rejeitar sem deliveryId', () => {
      const invalid = { ...validConfirmation, deliveryId: '' }
      expect(() => deliveryConfirmationSchema.parse(invalid)).toThrow()
    })

    it('deve rejeitar sem QR code', () => {
      const invalid = { ...validConfirmation, qrCode: '' }
      expect(() => deliveryConfirmationSchema.parse(invalid)).toThrow()
    })

    it('deve aceitar digitalSignature opcional', () => {
      const confirmation = { deliveryId: 'delivery-123', qrCode: 'CT-xyz' }
      expect(() => deliveryConfirmationSchema.parse(confirmation)).not.toThrow()
    })
  })

  describe('Security - Input Validation', () => {
    it('deve rejeitar SQL injection em email (email inválido)', () => {
      const malicious = {
        email: "admin@example.com'; DROP TABLE users; --",
        password: 'password123',
      }
      // Email com ; é inválido conforme Zod email validator
      expect(() => loginSchema.parse(malicious)).toThrow()
    })

    it('deve aceitar nomes com caracteres especiais legítimos', () => {
      const valid = {
        email: 'user@example.com',
        password: 'password123456',
        confirmPassword: 'password123456',
        name: "João José O'Neill",
      }
      expect(() => registerSchema.parse(valid)).not.toThrow()
    })

    it('deve aceitar nomes com tags HTML (Zod não sanitiza, API deve fazer)', () => {
      const nameWithHTML = {
        email: 'user@example.com',
        password: 'password123456',
        confirmPassword: 'password123456',
        name: '<script>alert("xss")</script>',
      }
      // Zod valida apenas format, não HTML sanitization (é responsabilidade da API)
      expect(() => registerSchema.parse(nameWithHTML)).not.toThrow()
    })

    it('deve rejeitar email com formato inválido', () => {
      const malicious = { email: 'user@example.com<script>', password: 'password123' }
      expect(() => loginSchema.parse(malicious)).toThrow()
    })

    it('deve validar que campos email sempre validam formato RFC 5322', () => {
      const invalidEmails = [
        'plainaddress',
        '@no-local.com',
        'Abc.example.com',
        'A@b@c@example.com',
      ]

      invalidEmails.forEach(email => {
        expect(() => loginSchema.parse({ email, password: 'password123' })).toThrow()
      })
    })
  })
})
