# SafeBill - AI-Powered Warranty & Guarantee Manager

**Empowering Indian consumers through intelligent warranty and guarantee management**

SafeBill is a comprehensive React Native Expo application that leverages cutting-edge AI to solve common consumer pain points, ensuring Indian consumers receive the full benefit of their purchases.

## 🚀 Features

### Core Functionality
- **Document Scanning**: Use your phone camera to scan bills and invoices with OCR technology
- **AI-Powered Extraction**: Advanced AI extracts all critical purchase and warranty details
- **Smart Reminders**: Automated alerts before warranties expire
- **AI Assistant**: Instant answers to warranty queries with contextual help
- **Digital Locker**: Securely store all purchase documents with intelligent data extraction

### Key Features
- **Integrated Knowledge Graph**: Access information on sellers, service centers, and policies
- **Consumer Rights Guidance**: Receive actionable advice and support for denied claims
- **Multi-language Support**: Support for 12+ Indian languages
- **Offline Capability**: Works without internet connection for basic features
- **Secure Storage**: All data encrypted and stored locally

## 🛠 Technology Stack

### Frontend
- **React Native** with Expo
- **TypeScript** for type safety
- **React Navigation** for navigation
- **NativeWind** for styling
- **React Native Paper** for UI components

### AI & Processing
- **OpenAI API** for natural language processing
- **Tesseract.js** for OCR functionality
- **Custom AI prompts** for warranty extraction

### Storage & Services
- **AsyncStorage** for local data persistence
- **Expo Notifications** for reminders
- **Expo Image Picker** for document scanning

## 📱 Screens

### Main Navigation
1. **Home**: Dashboard with quick actions and overview
2. **Digital Locker**: Manage all your products and warranties
3. **AI Assistant**: Chat with AI for warranty help
4. **Reminders**: Track upcoming warranty expirations
5. **More**: Settings, profile, and additional features

### Detailed Screens
- **Document Scanner**: Scan and process warranty documents
- **Product Detail**: View detailed product information
- **Warranty Detail**: Manage specific warranty information
- **AI Chat**: Contextual AI assistance
- **Settings**: App preferences and configuration
- **Profile**: User profile management
- **Claim Process**: Submit warranty claims
- **Consumer Rights**: Learn about your rights as a consumer

## 🏗 Project Structure

```
src/
├── components/          # Reusable UI components
├── constants/          # App constants and configuration
├── hooks/              # Custom React hooks
├── screens/            # All app screens
├── services/           # API and external services
├── types/              # TypeScript type definitions
└── utils/              # Utility functions
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- iOS Simulator or Android Emulator (for testing)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd SafeBillExpo
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```env
   EXPO_PUBLIC_OPENAI_API_KEY=your_openai_api_key_here
   ```

4. **Start the development server**
   ```bash
   npm start
   # or
   yarn start
   ```

5. **Run on device/simulator**
   ```bash
   # iOS
   npm run ios
   
   # Android
   npm run android
   
   # Web
   npm run web
   ```

## 🔧 Configuration

### OpenAI API Setup
1. Get an API key from [OpenAI](https://platform.openai.com/)
2. Add it to your `.env` file
3. The AI features will work with the API key

### Notification Setup
The app uses Expo Notifications for reminders. No additional setup required for development.

## 📱 Usage

### Adding Products
1. Tap the "Scan Document" button on the home screen
2. Take a photo of your warranty document or invoice
3. The AI will extract product and warranty information
4. Review and save the extracted data

### Managing Warranties
1. Go to "Digital Locker" to view all products
2. Tap on any product to see detailed information
3. View warranty details and expiry dates
4. Set up reminders for important dates

### Using AI Assistant
1. Go to "AI Assistant" tab
2. Ask questions about your warranties
3. Get instant answers and guidance
4. Access consumer rights information

## 🎨 Design System

### Colors
- **Primary**: Blue tones for main actions
- **Secondary**: Yellow/amber for highlights
- **Success**: Green for positive actions
- **Warning**: Orange for alerts
- **Error**: Red for errors
- **Indian**: Saffron, white, and green for cultural elements

### Typography
- **Headings**: Poppins font family
- **Body**: Inter font family
- **Sizes**: Responsive sizing from xs to 6xl

## 🔒 Privacy & Security

- All data is stored locally on your device
- No personal information is sent to external servers (except OpenAI API for AI features)
- Documents are processed locally using OCR
- Optional cloud backup (not implemented in current version)

## 🌍 Localization

The app supports multiple Indian languages:
- English, Hindi, Tamil, Telugu, Bengali
- Gujarati, Marathi, Kannada, Malayalam
- Odia, Punjabi, Assamese

## 🚧 Roadmap

### Phase 1: Core Features ✅
- [x] Basic app with OCR and document storage
- [x] AI assistant integration
- [x] Reminder system
- [x] Consumer rights information

### Phase 2: Enhanced Features (Planned)
- [ ] Cloud synchronization
- [ ] Advanced AI features
- [ ] Social sharing
- [ ] Analytics dashboard

### Phase 3: Ecosystem Integration (Future)
- [ ] Retailer partnerships
- [ ] Brand integrations
- [ ] Service center bookings
- [ ] Insurance integration

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For support and questions:
- Email: support@safebill.in
- Website: https://safebill.in
- Consumer Helpline: 1800-11-4000

## 🙏 Acknowledgments

- OpenAI for AI capabilities
- Expo team for the development platform
- React Native community for excellent libraries
- Indian consumer protection laws and regulations

---

**SafeBill** - Ensuring no Indian citizen ever loses their warranty benefits again! 🇮🇳

