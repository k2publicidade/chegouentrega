/**
 * Address utilities for CEP lookup and formatting
 */

// ViaCEP API interface
interface ViaCEPResponse {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  ibge: string;
  gia: string;
  ddd: string;
  siafi: string;
  erro?: boolean;
}

export interface AddressData {
  street: string;
  neighborhood: string;
  city: string;
  state: string;
  complement?: string;
}

/**
 * Format phone number with mask (XX) XXXXX-XXXX
 * @param value - The phone number string
 * @returns Formatted phone number
 */
export function formatPhoneNumber(value: string): string {
  const numbers = value.replace(/\D/g, '');

  if (numbers.length <= 2) {
    return numbers ? `(${numbers}` : '';
  }

  if (numbers.length <= 6) {
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
  }

  return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
}

/**
 * Format CEP with mask XXXXX-XXX
 * @param value - The CEP string
 * @returns Formatted CEP
 */
export function formatCEP(value: string): string {
  const numbers = value.replace(/\D/g, '');

  if (numbers.length <= 5) {
    return numbers;
  }

  return `${numbers.slice(0, 5)}-${numbers.slice(5, 8)}`;
}

/**
 * Extract only numbers from a string
 * @param value - The string to extract from
 * @returns Only numbers
 */
export function extractNumbers(value: string): string {
  return value.replace(/\D/g, '');
}

/**
 * Fetch address data from ViaCEP API
 * @param cep - The CEP to lookup
 * @returns Address data if found, null if error
 */
export async function fetchAddressFromCEP(cep: string): Promise<AddressData | null> {
  try {
    // Clean CEP to only numbers
    const cleanCEP = extractNumbers(cep);

    // Validate CEP format (must have 8 digits)
    if (cleanCEP.length !== 8) {
      return null;
    }

    // Format CEP for API call
    const formattedCEP = `${cleanCEP.slice(0, 5)}-${cleanCEP.slice(5)}`;

    // Call ViaCEP API
    const response = await fetch(`https://viacep.com.br/ws/${formattedCEP}/json/`);

    if (!response.ok) {
      return null;
    }

    const data: ViaCEPResponse = await response.json();

    // Check if API returned an error
    if (data.erro) {
      return null;
    }

    return {
      street: data.logradouro,
      neighborhood: data.bairro,
      city: data.localidade,
      state: data.uf,
      complement: data.complemento || undefined,
    };
  } catch (error) {
    console.error('Error fetching address from ViaCEP:', error);
    return null;
  }
}

/**
 * Validate CEP format
 * @param cep - The CEP to validate
 * @returns true if valid, false otherwise
 */
export function isValidCEP(cep: string): boolean {
  const cleanCEP = extractNumbers(cep);
  return cleanCEP.length === 8 && /^\d{8}$/.test(cleanCEP);
}

/**
 * Validate phone number format (Brazilian)
 * @param phone - The phone to validate
 * @returns true if valid, false otherwise
 */
export function isValidPhoneNumber(phone: string): boolean {
  const cleanPhone = extractNumbers(phone);
  // Brazilian phone format: 11 digits (area code + 9 digits for mobile, or 8 digits for landline)
  return cleanPhone.length === 11 && /^\d{11}$/.test(cleanPhone);
}
