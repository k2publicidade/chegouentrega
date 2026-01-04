/**
 * Tests for Resident JWT
 * CRITICIDADE: ALTA - Autenticação de residentes
 *
 * Valida que os JWTs são gerados corretamente, assinados e validados
 * com segurança apropriada contra tampering
 */

import {
  generateResidentToken,
  verifyResidentToken,
  isTokenExpired,
  getTokenRemainingTime,
  ResidentJWTPayload,
} from '@/lib/resident-jwt'
import jwt from 'jsonwebtoken'

describe('Resident JWT Functions', () => {
  const mockPayload: ResidentJWTPayload = {
    apartmentId: 'apt-123',
    condominiumId: 'condo-456',
    apartmentNumber: '101',
    apartmentBlock: 'A',
    residentName: 'João Silva',
    residentEmail: 'joao@example.com',
    condominiumName: 'Condomínio X',
    isResident: true,
    loginAt: new Date().toISOString(),
  }

  describe('generateResidentToken', () => {
    it('deve gerar um JWT válido', () => {
      const token = generateResidentToken(mockPayload)

      expect(token).toBeDefined()
      expect(typeof token).toBe('string')
      // JWT tem 3 partes separadas por pontos
      expect(token.split('.').length).toBe(3)
    })

    it('o token deve conter os dados do payload', () => {
      const token = generateResidentToken(mockPayload)
      const decoded = jwt.decode(token) as any

      expect(decoded.apartmentId).toBe(mockPayload.apartmentId)
      expect(decoded.condominiumId).toBe(mockPayload.condominiumId)
      expect(decoded.residentName).toBe(mockPayload.residentName)
    })

    it('o token deve incluir issuer e audience corretos', () => {
      const token = generateResidentToken(mockPayload)
      const decoded = jwt.decode(token) as any

      expect(decoded.iss).toBe('condomtrack')
      expect(decoded.aud).toBe('condomtrack-resident')
    })

    it('o token deve incluir timestamp de expiração', () => {
      const token = generateResidentToken(mockPayload)
      const decoded = jwt.decode(token) as any

      expect(decoded.exp).toBeDefined()
      expect(decoded.iat).toBeDefined()
      // exp deve ser no futuro
      expect(decoded.exp * 1000).toBeGreaterThan(Date.now())
    })

    it('tokens gerados devem ser diferentes (novo JWT a cada chamada)', async () => {
      const token1 = generateResidentToken(mockPayload)
      // Aguardar 1.1 segundos para garantir que o timestamp (iat em segundos) seja diferente
      await new Promise(resolve => setTimeout(resolve, 1100))
      const token2 = generateResidentToken(mockPayload)

      // JWTs devem ser diferentes porque incluem timestamp (iat) em segundos
      expect(token1).not.toBe(token2)
    })
  })

  describe('verifyResidentToken', () => {
    it('deve validar um token gerado corretamente', () => {
      const token = generateResidentToken(mockPayload)
      const verified = verifyResidentToken(token)

      expect(verified).toBeDefined()
      expect(verified?.apartmentId).toBe(mockPayload.apartmentId)
    })

    it('deve rejeitar token com assinatura inválida', () => {
      const token = generateResidentToken(mockPayload)
      // Modificar o token para invalidar a assinatura
      const tamperedToken = token.slice(0, -10) + 'tamperedxx'

      const verified = verifyResidentToken(tamperedToken)

      expect(verified).toBeNull()
    })

    it('deve rejeitar token com issuer errado', () => {
      // Criar um token com issuer incorreto
      const wrongToken = jwt.sign(mockPayload, process.env.JWT_SECRET!, {
        expiresIn: '7d',
        issuer: 'wrong-issuer',
        audience: 'condomtrack-resident',
      })

      const verified = verifyResidentToken(wrongToken)

      expect(verified).toBeNull()
    })

    it('deve rejeitar token com audience errada', () => {
      const wrongToken = jwt.sign(mockPayload, process.env.JWT_SECRET!, {
        expiresIn: '7d',
        issuer: 'condomtrack',
        audience: 'wrong-audience',
      })

      const verified = verifyResidentToken(wrongToken)

      expect(verified).toBeNull()
    })

    it('deve rejeitar token expirado', () => {
      // Criar um token que expirou há 1 segundo
      const expiredToken = jwt.sign(mockPayload, process.env.JWT_SECRET!, {
        expiresIn: '-1s',
        issuer: 'condomtrack',
        audience: 'condomtrack-resident',
      })

      const verified = verifyResidentToken(expiredToken)

      expect(verified).toBeNull()
    })

    it('deve retornar apenas os dados da sessão (sem claims JWT)', () => {
      const token = generateResidentToken(mockPayload)
      const verified = verifyResidentToken(token)

      expect(verified).toBeDefined()
      // Não deve incluir claims JWT
      expect('iat' in verified!).toBe(false)
      expect('exp' in verified!).toBe(false)
      expect('iss' in verified!).toBe(false)
      expect('aud' in verified!).toBe(false)
      // Deve incluir dados da sessão
      expect(verified?.apartmentId).toBeDefined()
      expect(verified?.residentName).toBeDefined()
    })
  })

  describe('isTokenExpired', () => {
    it('deve retornar false para token válido', () => {
      const token = generateResidentToken(mockPayload)

      expect(isTokenExpired(token)).toBe(false)
    })

    it('deve retornar true para token expirado', () => {
      const expiredToken = jwt.sign(mockPayload, process.env.JWT_SECRET!, {
        expiresIn: '-1s',
        issuer: 'condomtrack',
        audience: 'condomtrack-resident',
      })

      expect(isTokenExpired(expiredToken)).toBe(true)
    })

    it('deve retornar true para token inválido', () => {
      const invalidToken = 'invalid.token.here'

      expect(isTokenExpired(invalidToken)).toBe(true)
    })
  })

  describe('getTokenRemainingTime', () => {
    it('deve retornar tempo restante em segundos', () => {
      const token = generateResidentToken(mockPayload)
      const remaining = getTokenRemainingTime(token)

      // Token deve ter 7 dias = 604800 segundos
      // Permitir margem de 1 segundo
      expect(remaining).toBeGreaterThanOrEqual(604799)
      expect(remaining).toBeLessThanOrEqual(604800)
    })

    it('deve retornar 0 para token expirado', () => {
      const expiredToken = jwt.sign(mockPayload, process.env.JWT_SECRET!, {
        expiresIn: '-1s',
        issuer: 'condomtrack',
        audience: 'condomtrack-resident',
      })

      const remaining = getTokenRemainingTime(expiredToken)

      expect(remaining).toBe(0)
    })

    it('deve retornar 0 para token inválido', () => {
      const remaining = getTokenRemainingTime('invalid.token')

      expect(remaining).toBe(0)
    })
  })

  describe('Segurança contra tampering', () => {
    it('não deve aceitar token com payload modificado', () => {
      const token = generateResidentToken(mockPayload)
      const parts = token.split('.')

      // Modificar o payload (parte 2 do JWT)
      const decodedPayload = JSON.parse(
        Buffer.from(parts[1], 'base64').toString()
      )
      decodedPayload.apartmentId = 'apt-999' // Tentar mudar para outro apartamento

      const tamperedPayload = Buffer.from(
        JSON.stringify(decodedPayload)
      ).toString('base64')

      const tamperedToken = `${parts[0]}.${tamperedPayload}.${parts[2]}`

      const verified = verifyResidentToken(tamperedToken)

      expect(verified).toBeNull()
    })

    it('deve validar que apartmentId não foi modificado', () => {
      const token = generateResidentToken(mockPayload)
      const verified = verifyResidentToken(token)

      expect(verified?.apartmentId).toBe(mockPayload.apartmentId)
      expect(verified?.apartmentId).not.toBe('apt-999')
    })

    it('deve validar que condominiumId não foi modificado', () => {
      const token = generateResidentToken(mockPayload)
      const verified = verifyResidentToken(token)

      expect(verified?.condominiumId).toBe(mockPayload.condominiumId)
    })
  })

  describe('Dados sensíveis em token', () => {
    it('token contém email do residente', () => {
      const token = generateResidentToken(mockPayload)
      const decoded = jwt.decode(token) as any

      expect(decoded.residentEmail).toBe(mockPayload.residentEmail)
    })

    it('token é base64 mas NÃO deve ser decoded sem assinatura válida', () => {
      const token = generateResidentToken(mockPayload)

      // Qualquer pessoa pode fazer decode do JWT (é base64)
      // mas não pode modificar sem a assinatura
      const decoded = jwt.decode(token) as any
      expect(decoded.residentEmail).toBeDefined()

      // Modificar e tentar validar deve falhar
      const parts = token.split('.')
      const tamperedToken = `${parts[0]}.fake.${parts[2]}`
      expect(verifyResidentToken(tamperedToken)).toBeNull()
    })
  })
})
