# UHI + ABHA Integration Starter Kit

A complete Node.js starter kit for integrating **Unified Health Interface (UHI)** and **ABHA (Ayushman Bharat Health Account)** with ABDM Sandbox v3 API.

## 📋 Features

- ✅ ABDM Sandbox v3 Authentication (Client Credentials Flow)
- ✅ ABHA Health ID Verification
- ✅ UHI API Integration (HIP, HIU, etc.)
- ✅ Secure Credential Management (.env)
- ✅ Token Refresh Mechanism
- ✅ Error Handling & Logging
- ✅ Example API Requests

## 🚀 Quick Start

### Prerequisites
- Node.js 14+ and npm
- ABDM Sandbox Account (apply at [sandbox.abdm.gov.in](https://sandbox.abdm.gov.in))
- Client ID and Client Secret (from approval)

### Installation

```bash
# Clone the repository
git clone https://github.com/vishaalbaagade/uhi-abha-integration.git
cd uhi-abha-integration

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env
# Edit .env and add your credentials
```

### Configuration

Edit `.env` file with your ABDM Sandbox credentials:

```env
ABDM_CLIENT_ID=YOUR_SBXID_HERE
ABDM_CLIENT_SECRET=YOUR_SECRET_HERE
ABDM_GATEWAY_URL=https://dev.abdm.gov.in
ABDM_ENVIRONMENT=sandbox
```

### Running the Server

```bash
# Development
npm run dev

# Production
npm start
```

Server will run on `http://localhost:3000`

## 📁 Project Structure

```
uhi-abha-integration/
├── src/
│   ├── config/
│   │   └── abdm.config.js          # ABDM configuration
│   ├── services/
│   │   ├── auth.service.js         # Authentication service
│   │   ├── abha.service.js         # ABHA verification
│   │   └── uhi.service.js          # UHI API wrapper
│   ├── routes/
│   │   ├── abha.routes.js          # ABHA endpoints
│   │   └── uhi.routes.js           # UHI endpoints
│   ├── middleware/
│   │   └── auth.middleware.js      # Auth middleware
│   ├── app.js                      # Express app setup
│   └── logger.js                   # Winston logger
├── examples/
│   ├── abha-verification.example.js
│   └── uhi-api-calls.example.js
├── .env.example                    # Environment template
├── package.json
└── README.md
```

## 🔐 Authentication Flow

### 1. Get Access Token

```javascript
POST /gateway/v3/sessions
Content-Type: application/json

{
  "clientId": "YOUR_SBXID",
  "clientSecret": "YOUR_SECRET",
  "grantType": "client_credentials"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJSUzI1NiIsInR5cCI...",
  "expiresIn": 1800,
  "tokenType": "bearer"
}
```

### 2. Use Bearer Token

For all subsequent requests:
```
Authorization: Bearer <accessToken>
```

## 🏥 ABHA Health ID Verification

### Verify ABHA Number

```bash
curl -X POST http://localhost:3000/api/abha/verify \
  -H "Content-Type: application/json" \
  -d '{
    "abhaNumber": "YOUR_ABHA_NUMBER"
  }'
```

### Link ABHA to DigiLocker

1. Go to [abha.abdm.gov.in](https://abha.abdm.gov.in)
2. Log in with your mobile number
3. Download your ABHA card
4. Open DigiLocker → Browse Documents → Ministry of Health & Family Welfare
5. Search for "ABHA Health ID" and link it

## 📡 API Endpoints

### ABHA Endpoints
- `POST /api/abha/verify` - Verify ABHA number
- `GET /api/abha/details/:abhaNumber` - Get ABHA details

### UHI Endpoints
- `POST /api/uhi/hip/discover` - HIP Discovery
- `POST /api/uhi/hiu/link` - HIU Linking
- `GET /api/uhi/health-records` - Fetch health records

## 🧪 Testing with Postman

A Postman collection is available in the `examples/` folder. Import it to test all endpoints.

```bash
# Download Postman collection
# Import: examples/ABDM_v3.postman_collection.json
# Set variables in Postman:
# - {{client_id}}
# - {{client_secret}}
# - {{access_token}}
```

## 🔗 Useful Resources

- [ABDM Sandbox Portal](https://sandbox.abdm.gov.in/)
- [ABHA Portal](https://abha.abdm.gov.in/)
- [ABDM v3 API Documentation](https://dev.abdm.gov.in/)
- [DigiLocker Support](https://digitallocker.gov.in/)
- [ABDM Postman Collection](https://github.com/Nirmitee-tech/abdm-v3-postman-collection)

## ⚠️ Important Notes

1. **Keep Secrets Safe:**
   - Never commit `.env` to git
   - Rotate credentials regularly
   - Use environment variables in production

2. **Token Management:**
   - Tokens expire after 30 minutes
   - Implement auto-refresh mechanism
   - Cache tokens securely

3. **Rate Limiting:**
   - ABDM APIs have rate limits
   - Implement exponential backoff for retries
   - Monitor API usage

4. **Data Privacy:**
   - Comply with ABDM data privacy guidelines
   - Encrypt sensitive health data
   - Maintain audit logs

## 🐛 Troubleshooting

### "Unable to view ABHA Health ID from DigiLocker"

1. Verify mobile number is linked to both ABHA and DigiLocker
2. Check ABHA status at [abha.abdm.gov.in](https://abha.abdm.gov.in/)
3. Update DigiLocker app to latest version
4. Clear app cache and try again
5. Contact ABHA support: 1800-11-4477

### Authentication Errors (401/403)

1. Verify Client ID and Secret are correct
2. Check if credentials are approved in ABDM sandbox
3. Ensure token hasn't expired
4. Check bridge role permissions

### API Rate Limiting

1. Implement exponential backoff
2. Cache responses where applicable
3. Monitor API usage dashboard
4. Contact ABDM support for higher limits

## 📞 Support

- **ABDM Support:** support@abdm.gov.in
- **ABHA Helpline:** 1800-11-4477
- **DigiLocker Support:** support@digitallocker.gov.in

## 📝 License

MIT License - see LICENSE file for details

## 👨‍💻 Author

Vishaal Baagade - [@vishaalbaagade](https://github.com/vishaalbaagade)
