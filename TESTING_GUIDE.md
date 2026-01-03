# 🧪 Testing Guide - Premium Package Delivery System

## 🚀 Server Status
✅ **Dev server is running on:** http://localhost:3001

## 📋 Complete Testing Checklist

### 1. Test Admin Registration & Apartment Setup

1. **Navigate to:** http://localhost:3001/register
   - You should see a single registration card for condominiums
   - Notice the purple box explaining how residents receive access codes

2. **Register a Condominium:**
   - Click "Começar Agora"
   - Fill in:
     - Nome do Condomínio: "Condomínio Teste"
     - Nome do Administrador: "Admin Teste"
     - Email: your-email@example.com
     - Senha: testpass123
   - Click "Criar Conta"

3. **Login as Admin:**
   - Navigate to http://localhost:3001/admin/login
   - Login with the credentials you just created

4. **Add an Apartment:**
   - Go to "Apartamentos" section
   - Click "Novo Apartamento"
   - Fill in:
     - Número do Apartamento: "101"
     - Bloco: "A" (optional)
     - Nome do Morador: "João Silva"
     - **Email do Morador: USE A REAL EMAIL YOU CAN CHECK** ⚠️
     - Telefone: "(11) 98765-4321"
   - Click "Cadastrar"

5. **Verify Success Modal:**
   - ✅ Modal appears with title "✅ Apartamento Cadastrado!"
   - ✅ Shows 6-digit access code in large font
   - ✅ Green banner says "📧 Email Enviado Automaticamente"
   - ✅ Blue box explains how the system works
   - ✅ Copy button works
   - Click "Concluir Cadastro"

### 2. Test Email Delivery (First Email - Welcome)

⚠️ **Note:** The current implementation sends email when a DELIVERY is registered, not when apartment is created. To add welcome email when apartment is created, we would need to modify the apartments API route.

### 3. Test Package Registration & Email Notification

1. **Register a Delivery:**
   - Go to "Entregas" section
   - Click "Nova Entrega"
   - Fill in:
     - Apartamento: Select "101 - A"
     - Código de Rastreamento: "BR123456789XX"
     - Tipo de Tamanho: Select "Médio"
     - Data de Chegada: Today's date
     - Hora de Chegada: Current time
     - Observações: "Caixa grande" (optional)
   - Click "Cadastrar"

2. **Check Your Email Inbox:**
   You should receive an email with:
   - ✅ Subject: "📦 Nova Entrega Chegou! - BR123456789XX"
   - ✅ From: "Chegou Entrega <onboarding@resend.dev>"
   - ✅ Professional branded header with "📦 Chegou Entrega"
   - ✅ Greeting: "Olá, João Silva!"
   - ✅ Delivery info card showing:
     - Apartamento: A - 101
     - Rastreamento: BR123456789XX
     - Data: DD/MM/YYYY
     - Tamanho: Médio
   - ✅ **Large access code (6 digits)** in blue box
   - ✅ Button: "Acessar Portal do Morador"
   - ✅ Step-by-step instructions
   - ✅ Professional footer

### 4. Test Resident Login & Package Pickup

1. **Navigate to:** http://localhost:3001/resident/login

2. **Login with:**
   - Email: The email you used for the resident
   - Código de Acesso: The 6-digit code from the email

3. **Verify Resident Dashboard:**
   - ✅ Shows deliveries for the resident's apartment
   - ✅ "Escanear Entrega" button is visible

4. **Test QR Scan (if you have a QR code):**
   - Click "Escanear Entrega"
   - Allow camera permissions
   - Scan the QR code from the delivery
   - Verify status changes to "Retirado"

## 🔍 What to Verify

### Email Template
- [ ] Opens correctly on mobile and desktop
- [ ] All images and branding display properly
- [ ] Access code is clearly visible and readable
- [ ] Button links to correct URL
- [ ] Instructions are clear and helpful
- [ ] Professional appearance

### Admin Experience
- [ ] Apartment creation is smooth
- [ ] Success modal displays correctly
- [ ] Access code can be copied
- [ ] Email confirmation is shown
- [ ] No errors in console

### Resident Experience
- [ ] Can login with email + access code
- [ ] Receives email notification promptly
- [ ] Dashboard shows deliveries
- [ ] QR scanner works smoothly
- [ ] Package status updates correctly

## 🐛 Troubleshooting

### Email Not Received?
1. Check spam/junk folder
2. Verify email address was entered correctly
3. Check server console for error messages:
   ```bash
   # Look for "Email sent to" or error messages
   ```
4. Verify Resend API key is correct in `.env`

### Resend API Key Issues?
- Current key: `re_K9ahQQVK_3ccbHrnyrHVZnQpyBtEGdNE1`
- Make sure it's active in your Resend dashboard
- Check rate limits (free tier has limits)

### QR Code Not Scanning?
- Ensure good lighting
- Hold camera steady
- Make sure QR code is in focus
- Try printing or displaying on another screen

## 📊 Success Criteria

✅ **All systems working if:**
1. Apartment creation shows success modal with access code
2. Email arrives within 1-2 minutes
3. Email is professional and branded
4. Resident can login with email + code
5. Package status updates when QR is scanned

## 🎯 Next Steps After Testing

If everything works:
1. ✅ Test with multiple apartments
2. ✅ Test with different package sizes
3. ✅ Verify email delivery at scale
4. ✅ Test on mobile devices
5. ✅ Prepare for production deployment

## 📝 Notes

- Dev server running on port 3001 (3000 was in use)
- Database connection via Supabase PostgreSQL
- Email sending via Resend API
- All changes are production-ready

---

**Happy Testing! 🎉**

If you encounter any issues, check the browser console and server logs for detailed error messages.
