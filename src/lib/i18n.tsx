import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { Globe } from 'lucide-react';

export type AppLanguage = 'en' | 'hi' | 'es' | 'fr';

export const LANGUAGE_OPTIONS: { code: AppLanguage; label: string; nativeLabel: string }[] = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
  { code: 'es', label: 'Spanish', nativeLabel: 'Español' },
  { code: 'fr', label: 'French', nativeLabel: 'Français' },
];

const TRANSLATIONS: Record<AppLanguage, Record<string, string>> = {
  en: {
    'nav.features': 'Features',
    'nav.templates': 'Templates',
    'nav.howItWorks': 'How It Works',
    'nav.explore': 'Explore',
    'nav.getStarted': 'Get Started',
    'nav.signIn': 'Sign in',
    'hero.eyebrow': 'Portfolio Studio for Student Freelancers, Designers & Engineers',
    'hero.titlePre': 'Craft a portfolio that',
    'hero.titleHighlight': 'wins trust',
    'hero.titlePost': 'before the first call.',
    'hero.subtitle':
      'Assemble your work inside a distraction-free workspace. Switch live across four layout architectures, refine copy with Gemini AI, and publish to your clean /p/handle URL with a scannable QR code.',
    'hero.ctaPrimary': 'Get Started Free',
    'hero.ctaSecondary': 'Explore Portfolios',
    'hero.googleDirect': 'Or continue directly with Google',
    'hero.connecting': 'Connecting to Google...',
    'lookup.badge': 'Public Portfolio Directory Lookup',
    'lookup.title': 'Have a creator’s portfolio handle?',
    'lookup.subtitle':
      'Enter their slug below to open their published portfolio directly—no sign-in required.',
    'lookup.button': 'Open Portfolio',
    'auth.welcome': 'Welcome to your portfolio studio',
    'auth.subtitle':
      'Sign in with your Google account to save workspace drafts, customize templates, and publish your custom /p/handle URL.',
    'auth.continueGoogle': 'Continue with Google',
    'auth.privacyTitle': 'Private workspace until you publish',
    'auth.privacyDesc':
      'Your profile drafts, unpublished edits, and account email stay private inside your workspace. Visitors only see what you explicitly publish.',
    'auth.securedBy': 'Secured by Firebase Authentication & Cloud Firestore',
    'ws.dashboard': 'Dashboard',
    'ws.profile': 'Profile Editor',
    'ws.projects': 'Project Editor',
    'ws.preview': 'Live Preview',
    'ws.templates': 'Templates',
    'ws.ai': 'AI Review',
    'ws.share': 'QR & Publish',
    'ws.workspace': 'Workspace',
    'ws.unsaved': 'Unsaved draft',
    'ws.signOut': 'Sign out',
    'ws.claimUrl': 'Claim URL',
    'ws.publishLive': 'Publish Live',
    'ws.syncLive': 'Sync Live',
    'ws.publishing': 'Publishing...',
    'dash.welcome': 'Welcome back',
    'dash.subtitle':
      'Complete the 3 quick steps below to take your portfolio live and shareable anywhere.',
    'dash.editProfile': 'Edit Profile',
    'dash.livePreview': 'Live Preview',
    'dash.quickGuideTitle': 'Quick 3-Step Launch Guide',
    'dash.step1': 'Add Name & Headline',
    'dash.step2': 'Claim Your /p/handle URL',
    'dash.step3': 'Publish Live & Get QR',
    'dash.completion': 'Profile Completion',
    'dash.pubStatus': 'Publication Status',
    'dash.publishedLive': 'Published Live',
    'dash.privateDraft': 'Private Draft',
    'dash.noSlug': 'No public slug claimed yet',
    'dash.claimPublicUrl': 'Claim Public URL',
    'dash.metrics': 'Portfolio Metrics',
    'dash.projectsCount': 'Projects',
    'dash.featuredCount': 'Featured',
    'dash.skillsCount': 'Skills',
    'dash.recentProjects': 'Recent Projects',
    'dash.viewAll': 'View All',
    'dash.addFirstProject': 'Add First Project',
    'dash.miniPreview': 'Live Portfolio Preview',
    'dash.fullPreview': 'Full Preview',
    'prof.title': 'Profile Editor',
    'prof.subtitle':
      'Set your identity, claim your unique /p/handle URL, add skills, and save your draft.',
    'prof.saveDraft': 'Save Profile Draft',
    'prof.savingDraft': 'Saving Draft...',
    'prof.urlTitle': 'Claim Your Public Portfolio URL',
    'prof.urlDesc':
      'Pick a unique handle for your live portfolio link and scannable QR code, then click Claim URL.',
    'prof.checkAvailability': 'Check',
    'prof.claimNow': 'Claim URL',
    'prof.claiming': 'Claiming...',
    'prof.claimedBadge': 'Claimed & Reserved',
    'prof.suggested': 'Suggested:',
    'prof.useSuggested': 'Use this',
    'proj.title': 'Project Editor',
    'proj.subtitle':
      'Add case studies, upload cover images, feature your best work, and link live demos.',
    'proj.add': 'Add Project',
    'proj.createFirst': 'Create First Project',
    'share.title': 'Publish & QR Code Sharing',
    'share.subtitle':
      'Claim your link, publish your portfolio live, and download a scannable QR code.',
    'share.claimTitle': 'Claim your public portfolio URL right here',
    'share.claimDesc':
      'Enter a short handle (letters, numbers, hyphens) and click Claim URL to generate your live link and QR code.',
    'share.copyLink': 'Copy Link',
    'share.copied': 'Copied',
    'share.publishSite': 'Publish Portfolio Live',
    'share.updateSite': 'Update Published Site',
    'share.openPublic': 'Open Public Portfolio',
    'share.unpublish': 'Unpublish',
    'share.downloadPng': 'Download PNG',
    'share.downloadSvg': 'Download SVG',
    'pub.work': 'Work',
    'pub.capabilities': 'Capabilities',
    'pub.background': 'Background',
    'pub.contact': 'Contact',
    'pub.selectedProjects': 'Selected Projects',
    'pub.skillsTools': 'Skills & Tools',
    'pub.experience': 'Experience',
    'pub.education': 'Education',
    'pub.allWork': 'All Work',
    'pub.featured': 'Featured',
    'pub.details': 'Details',
    'pub.liveDemo': 'Live Demo',
    'pub.sourceCode': 'Source Code',
    'pub.shareQr': 'Share QR',
    'pub.downloadQr': 'Download QR Code',
    'pub.builtWith': 'Built with FolioCraft',
    'pub.notFound': 'Portfolio not found',
    'pub.private': 'This portfolio is currently private',
    'pub.backHome': 'Back to FolioCraft',
    'ai.title': 'AI Portfolio Review',
    'ai.subtitle':
      'Analyze your actual profile, skills, and project case studies via Gemini AI. Every edit requires your explicit approval.',
    'ai.analyze': 'Analyze Portfolio',
    'ai.analyzing': 'Analyzing Portfolio...',
    'ai.reanalyze': 'Re-analyze',
    'ai.retry': 'Try Again',
    'ai.errorTitle': 'Could not complete AI review',
    'ai.summary': 'Editorial Summary',
    'ai.apply': 'Approve & Apply',
    'ai.applied': 'Applied to Draft',
    'ai.dismiss': 'Dismiss',
    'ai.current': 'Current',
    'ai.suggested': 'Suggested Improvement',
    'ai.readyTitle': 'Ready to review your portfolio content',
    'ai.readyDesc':
      'Click "Analyze Portfolio" to evaluate your current headline, bio, skills, and project descriptions. Nothing updates automatically—you approve each change individually.',
    'tpl.title': 'Templates & Customization',
    'tpl.saveTheme': 'Save Theme',
  },
  hi: {
    'nav.features': 'फ़ीचर्स',
    'nav.templates': 'टेम्प्लेट्स',
    'nav.howItWorks': 'कैसे काम करता है',
    'nav.explore': 'खोजें',
    'nav.getStarted': 'शुरू करें',
    'nav.signIn': 'साइन इन',
    'hero.eyebrow': 'स्टूडेंट फ्रीलांसर्स, डिज़ाइनर्स और डेवलपर्स के लिए पोर्टफोलियो स्टूडियो',
    'hero.titlePre': 'ऐसा पोर्टफोलियो बनाएं जो',
    'hero.titleHighlight': 'पहली नज़र में भरोसा',
    'hero.titlePost': 'जीत ले।',
    'hero.subtitle':
      'अपने प्रोजेक्ट्स और प्रोफ़ाइल को आसानी से सजाएं। 4 प्रोफेशनल टेम्प्लेट्स में बदलें, Gemini AI से सुधार लें, और अपने /p/handle लिंक व QR कोड के साथ पब्लिश करें।',
    'hero.ctaPrimary': 'मुफ़्त शुरू करें',
    'hero.ctaSecondary': 'टेम्प्लेट्स देखें',
    'hero.googleDirect': 'या सीधे Google से साइन इन करें',
    'hero.connecting': 'Google से जुड़ रहा है...',
    'lookup.badge': 'पब्लिक पोर्टफोलियो खोजें',
    'lookup.title': 'क्या किसी क्रिएटर का हैंडल है?',
    'lookup.subtitle':
      'नीचे उनका स्लग डालें और बिना लॉगिन के उनका पब्लिश्ड पोर्टफोलियो सीधे देखें।',
    'lookup.button': 'पोर्टफोलियो खोलें',
    'auth.welcome': 'आपके पोर्टफोलियो स्टूडियो में स्वागत है',
    'auth.subtitle':
      'ड्राफ़्ट सेव करने, टेम्प्लेट कस्टमाइज़ करने और अपना /p/handle URL पब्लिश करने के लिए Google से साइन इन करें।',
    'auth.continueGoogle': 'Google से जारी रखें',
    'auth.privacyTitle': 'पब्लिश करने तक वर्कस्पेस प्राइवेट रहेगा',
    'auth.privacyDesc':
      'आपके ड्राफ़्ट और पर्सनल ईमेल सुरक्षित रूप से प्राइवेट रहते हैं। विज़िटर्स को केवल वही दिखता है जो आप पब्लिश करते हैं।',
    'auth.securedBy': 'Firebase Auth और Cloud Firestore द्वारा सुरक्षित',
    'ws.dashboard': 'डैशबोर्ड',
    'ws.profile': 'प्रोफ़ाइल एडिटर',
    'ws.projects': 'प्रोजेक्ट एडिटर',
    'ws.preview': 'लाइव प्रीव्यू',
    'ws.templates': 'टेम्प्लेट्स',
    'ws.ai': 'AI समीक्षा',
    'ws.share': 'QR और पब्लिश',
    'ws.workspace': 'वर्कस्पेस',
    'ws.unsaved': 'असहेजा ड्राफ़्ट',
    'ws.signOut': 'साइन आउट',
    'ws.claimUrl': 'URL क्लेम करें',
    'ws.publishLive': 'लाइव पब्लिश करें',
    'ws.syncLive': 'लाइव अपडेट करें',
    'ws.publishing': 'पब्लिश हो रहा है...',
    'dash.welcome': 'वापसी पर स्वागत है',
    'dash.subtitle':
      'अपना पोर्टफोलियो तुरंत लाइव और शेयर करने के लिए नीचे दिए गए 3 आसान स्टेप्स पूरे करें।',
    'dash.editProfile': 'प्रोफ़ाइल एडिट करें',
    'dash.livePreview': 'लाइव प्रीव्यू',
    'dash.quickGuideTitle': '3 आसान स्टेप्स में लॉन्च करें',
    'dash.step1': 'नाम और हेडलाइन जोड़ें',
    'dash.step2': 'अपना /p/handle URL क्लेम करें',
    'dash.step3': 'लाइव पब्लिश और QR पाएं',
    'dash.completion': 'प्रोफ़ाइल पूर्णता',
    'dash.pubStatus': 'पब्लिकेशन स्थिति',
    'dash.publishedLive': 'लाइव और पब्लिक',
    'dash.privateDraft': 'प्राइवेट ड्राफ़्ट',
    'dash.noSlug': 'अभी कोई पब्लिक स्लग क्लेम नहीं है',
    'dash.claimPublicUrl': 'पब्लिक URL क्लेम करें',
    'dash.metrics': 'पोर्टफोलियो आंकड़े',
    'dash.projectsCount': 'प्रोजेक्ट्स',
    'dash.featuredCount': 'फ़ीचर्ड',
    'dash.skillsCount': 'स्किल्स',
    'dash.recentProjects': 'हाल के प्रोजेक्ट्स',
    'dash.viewAll': 'सभी देखें',
    'dash.addFirstProject': 'पहला प्रोजेक्ट जोड़ें',
    'dash.miniPreview': 'लाइव पोर्टफोलियो प्रीव्यू',
    'dash.fullPreview': 'पूरा प्रीव्यू',
    'prof.title': 'प्रोफ़ाइल एडिटर',
    'prof.subtitle':
      'अपनी पहचान, यूनिक /p/handle URL, स्किल्स और अनुभव जोड़ें और ड्राफ़्ट सेव करें।',
    'prof.saveDraft': 'प्रोफ़ाइल ड्राफ़्ट सेव करें',
    'prof.savingDraft': 'सेव हो रहा है...',
    'prof.urlTitle': 'अपना पब्लिक पोर्टफोलियो URL क्लेम करें',
    'prof.urlDesc':
      'अपने लाइव लिंक और QR कोड के लिए एक यूनिक नाम चुनें और "URL क्लेम करें" दबाएं।',
    'prof.checkAvailability': 'जांचें',
    'prof.claimNow': 'URL क्लेम करें',
    'prof.claiming': 'क्लेम हो रहा है...',
    'prof.claimedBadge': 'क्लेम और सुरक्षित',
    'prof.suggested': 'सुझाव:',
    'prof.useSuggested': 'इस्तेमाल करें',
    'proj.title': 'प्रोजेक्ट एडिटर',
    'proj.subtitle':
      'अपने प्रोजेक्ट्स, कवर इमेज, टेक स्टैक और GitHub/लाइव डेमो लिंक जोड़ें।',
    'proj.add': 'प्रोजेक्ट जोड़ें',
    'proj.createFirst': 'पहला प्रोजेक्ट बनाएं',
    'share.title': 'पब्लिश और QR कोड शेयरिंग',
    'share.subtitle':
      'अपना लिंक क्लेम करें, साइट लाइव पब्लिश करें और QR कोड डाउनलोड करें।',
    'share.claimTitle': 'यहीं से अपना पब्लिक पोर्टफोलियो URL क्लेम करें',
    'share.claimDesc':
      'एक छोटा हैंडल लिखें (अक्षर, नंबर, हाइफ़न) और लाइव लिंक व QR कोड पाने के लिए Claim URL दबाएं।',
    'share.copyLink': 'लिंक कॉपी करें',
    'share.copied': 'कॉपी हो गया',
    'share.publishSite': 'पोर्टफोलियो लाइव पब्लिश करें',
    'share.updateSite': 'पब्लिश्ड साइट अपडेट करें',
    'share.openPublic': 'पब्लिक पोर्टफोलियो खोलें',
    'share.unpublish': 'अनपब्लिश करें',
    'share.downloadPng': 'PNG डाउनलोड करें',
    'share.downloadSvg': 'SVG डाउनलोड करें',
    'pub.work': 'प्रोजेक्ट्स',
    'pub.capabilities': 'स्किल्स',
    'pub.background': 'अनुभव और शिक्षा',
    'pub.contact': 'संपर्क',
    'pub.selectedProjects': 'चुने हुए प्रोजेक्ट्स',
    'pub.skillsTools': 'स्किल्स और टूल्स',
    'pub.experience': 'अनुभव',
    'pub.education': 'शिक्षा',
    'pub.allWork': 'सभी प्रोजेक्ट्स',
    'pub.featured': 'फ़ीचर्ड',
    'pub.details': 'विवरण',
    'pub.liveDemo': 'लाइव डेमो',
    'pub.sourceCode': 'सोर्स कोड',
    'pub.shareQr': 'QR शेयर करें',
    'pub.downloadQr': 'QR कोड डाउनलोड करें',
    'pub.builtWith': 'FolioCraft से निर्मित',
    'pub.notFound': 'पोर्टफोलियो नहीं मिला',
    'pub.private': 'यह पोर्टफोलियो अभी प्राइवेट है',
    'pub.backHome': 'FolioCraft पर वापस जाएं',
    'ai.title': 'AI पोर्टफोलियो समीक्षा',
    'ai.subtitle':
      'Gemini AI से अपनी प्रोफ़ाइल, स्किल्स और प्रोजेक्ट्स की समीक्षा पाएं। कोई भी बदलाव आपकी अनुमति के बाद ही लागू होता है।',
    'ai.analyze': 'पोर्टफोलियो जांचें',
    'ai.analyzing': 'जांच हो रही है...',
    'ai.reanalyze': 'फिर से जांचें',
    'ai.retry': 'दोबारा प्रयास करें',
    'ai.errorTitle': 'AI समीक्षा पूरी नहीं हो सकी',
    'ai.summary': 'सारांश',
    'ai.apply': 'मंज़ूर करें और लागू करें',
    'ai.applied': 'ड्राफ़्ट में लागू हो गया',
    'ai.dismiss': 'हटाएं',
    'ai.current': 'मौजूदा',
    'ai.suggested': 'सुझाया गया सुधार',
    'ai.readyTitle': 'आपके पोर्टफोलियो की समीक्षा के लिए तैयार',
    'ai.readyDesc':
      'अपनी हेडलाइन, बायो, स्किल्स और प्रोजेक्ट विवरण सुधारने के लिए "पोर्टफोलियो जांचें" दबाएं। कुछ भी अपने आप नहीं बदलता—आप हर सुझाव को खुद मंज़ूरी देते हैं।',
    'tpl.title': 'टेम्प्लेट्स और कस्टमाइज़ेशन',
    'tpl.saveTheme': 'थीम सेव करें',
  },
  es: {
    'nav.features': 'Funciones',
    'nav.templates': 'Plantillas',
    'nav.howItWorks': 'Cómo funciona',
    'nav.explore': 'Explorar',
    'nav.getStarted': 'Comenzar',
    'nav.signIn': 'Iniciar sesión',
    'hero.eyebrow': 'Estudio de Portafolio para Freelancers, Diseñadores e Ingenieros',
    'hero.titlePre': 'Crea un portafolio que',
    'hero.titleHighlight': 'genere confianza',
    'hero.titlePost': 'antes de la primera llamada.',
    'hero.subtitle':
      'Organiza tu trabajo en un espacio limpio. Cambia entre 4 arquitecturas en vivo, mejora tus textos con Gemini AI y publica en tu URL /p/handle con código QR.',
    'hero.ctaPrimary': 'Comenzar Gratis',
    'hero.ctaSecondary': 'Ver Plantillas',
    'hero.googleDirect': 'O continuar directamente con Google',
    'hero.connecting': 'Conectando con Google...',
    'lookup.badge': 'Directorio de Portafolios Públicos',
    'lookup.title': '¿Tienes el usuario de un creador?',
    'lookup.subtitle':
      'Ingresa su identificador abajo para abrir su portafolio publicado sin iniciar sesión.',
    'lookup.button': 'Abrir Portafolio',
    'auth.welcome': 'Bienvenido a tu estudio de portafolio',
    'auth.subtitle':
      'Inicia sesión con Google para guardar borradores en la nube y publicar tu URL /p/handle.',
    'auth.continueGoogle': 'Continuar con Google',
    'auth.privacyTitle': 'Espacio privado hasta que publiques',
    'auth.privacyDesc':
      'Tus borradores y correo personal permanecen privados hasta que hagas clic en Publicar.',
    'auth.securedBy': 'Protegido por Firebase Auth y Cloud Firestore',
    'ws.dashboard': 'Panel',
    'ws.profile': 'Editor de Perfil',
    'ws.projects': 'Proyectos',
    'ws.preview': 'Vista en Vivo',
    'ws.templates': 'Plantillas',
    'ws.ai': 'Revisión IA',
    'ws.share': 'QR y Publicar',
    'ws.workspace': 'Espacio',
    'ws.unsaved': 'Borrador sin guardar',
    'ws.signOut': 'Cerrar sesión',
    'ws.claimUrl': 'Reclamar URL',
    'ws.publishLive': 'Publicar',
    'ws.syncLive': 'Actualizar Sitio',
    'ws.publishing': 'Publicando...',
    'dash.welcome': 'Bienvenido de nuevo',
    'dash.subtitle':
      'Completa estos 3 pasos rápidos para publicar y compartir tu portafolio.',
    'dash.editProfile': 'Editar Perfil',
    'dash.livePreview': 'Vista en Vivo',
    'dash.quickGuideTitle': 'Guía Rápida de 3 Pasos',
    'dash.step1': 'Añade Nombre y Titular',
    'dash.step2': 'Reclama tu URL /p/handle',
    'dash.step3': 'Publica y Obtén tu QR',
    'dash.completion': 'Progreso del Perfil',
    'dash.pubStatus': 'Estado de Publicación',
    'dash.publishedLive': 'Publicado en Vivo',
    'dash.privateDraft': 'Borrador Privado',
    'dash.noSlug': 'Aún no reclamas tu URL pública',
    'dash.claimPublicUrl': 'Reclamar URL Pública',
    'dash.metrics': 'Métricas',
    'dash.projectsCount': 'Proyectos',
    'dash.featuredCount': 'Destacados',
    'dash.skillsCount': 'Habilidades',
    'dash.recentProjects': 'Proyectos Recientes',
    'dash.viewAll': 'Ver Todos',
    'dash.addFirstProject': 'Crear Primer Proyecto',
    'dash.miniPreview': 'Vista Previa en Vivo',
    'dash.fullPreview': 'Vista Completa',
    'prof.title': 'Editor de Perfil',
    'prof.subtitle':
      'Configura tu identidad, reclama tu URL /p/handle, agrega habilidades y guarda tu borrador.',
    'prof.saveDraft': 'Guardar Borrador',
    'prof.savingDraft': 'Guardando...',
    'prof.urlTitle': 'Reclama tu URL Pública',
    'prof.urlDesc':
      'Elige un identificador único para tu enlace y código QR, y pulsa Reclamar URL.',
    'prof.checkAvailability': 'Verificar',
    'prof.claimNow': 'Reclamar URL',
    'prof.claiming': 'Reclamando...',
    'prof.claimedBadge': 'Reclamada y Reservada',
    'prof.suggested': 'Sugerencia:',
    'prof.useSuggested': 'Usar esta',
    'proj.title': 'Editor de Proyectos',
    'proj.subtitle':
      'Agrega casos de estudio, portadas, tecnologías y enlaces de demostración.',
    'proj.add': 'Agregar Proyecto',
    'proj.createFirst': 'Crear Primer Proyecto',
    'share.title': 'Publicar y Compartir QR',
    'share.subtitle':
      'Reclama tu enlace, publica en vivo y descarga tu código QR en alta resolución.',
    'share.claimTitle': 'Reclama tu URL pública aquí',
    'share.claimDesc':
      'Escribe un identificador corto y pulsa Reclamar URL para crear tu enlace público y código QR.',
    'share.copyLink': 'Copiar Enlace',
    'share.copied': 'Copiado',
    'share.publishSite': 'Publicar Portafolio',
    'share.updateSite': 'Actualizar Sitio Publicado',
    'share.openPublic': 'Abrir Portafolio Público',
    'share.unpublish': 'Despublicar',
    'share.downloadPng': 'Descargar PNG',
    'share.downloadSvg': 'Descargar SVG',
    'pub.work': 'Trabajo',
    'pub.capabilities': 'Habilidades',
    'pub.background': 'Trayectoria',
    'pub.contact': 'Contacto',
    'pub.selectedProjects': 'Proyectos Seleccionados',
    'pub.skillsTools': 'Habilidades y Herramientas',
    'pub.experience': 'Experiencia',
    'pub.education': 'Educación',
    'pub.allWork': 'Todos',
    'pub.featured': 'Destacados',
    'pub.details': 'Detalles',
    'pub.liveDemo': 'Demo en Vivo',
    'pub.sourceCode': 'Código Fuente',
    'pub.shareQr': 'Compartir QR',
    'pub.downloadQr': 'Descargar Código QR',
    'pub.builtWith': 'Creado con FolioCraft',
    'pub.notFound': 'Portafolio no encontrado',
    'pub.private': 'Este portafolio es privado actualmente',
    'pub.backHome': 'Volver a FolioCraft',
    'ai.title': 'Revisión IA del Portafolio',
    'ai.subtitle':
      'Analiza tu perfil, habilidades y proyectos reales con Gemini AI. Cada cambio requiere tu aprobación explícita.',
    'ai.analyze': 'Analizar Portafolio',
    'ai.analyzing': 'Analizando...',
    'ai.reanalyze': 'Volver a analizar',
    'ai.retry': 'Reintentar',
    'ai.errorTitle': 'No se pudo completar la revisión IA',
    'ai.summary': 'Resumen Editorial',
    'ai.apply': 'Aprobar y Aplicar',
    'ai.applied': 'Aplicado al Borrador',
    'ai.dismiss': 'Descartar',
    'ai.current': 'Actual',
    'ai.suggested': 'Mejora Sugerida',
    'ai.readyTitle': 'Listo para revisar tu portafolio',
    'ai.readyDesc':
      'Pulsa "Analizar Portafolio" para evaluar tu titular, biografía, habilidades y proyectos. Nada se actualiza solo: tú apruebas cada cambio.',
    'tpl.title': 'Plantillas y Personalización',
    'tpl.saveTheme': 'Guardar Tema',
  },
  fr: {
    'nav.features': 'Fonctionnalités',
    'nav.templates': 'Modèles',
    'nav.howItWorks': 'Fonctionnement',
    'nav.explore': 'Explorer',
    'nav.getStarted': 'Commencer',
    'nav.signIn': 'Connexion',
    'hero.eyebrow': 'Studio Portfolio pour Freelances, Designers & Développeurs',
    'hero.titlePre': 'Créez un portfolio qui',
    'hero.titleHighlight': 'inspire confiance',
    'hero.titlePost': 'dès le premier regard.',
    'hero.subtitle':
      'Rassemblez vos projets dans un espace épuré. Alternez entre 4 modèles, améliorez vos textes avec Gemini AI et publiez sur /p/handle avec un QR code.',
    'hero.ctaPrimary': 'Commencer Gratuitement',
    'hero.ctaSecondary': 'Voir les Modèles',
    'hero.googleDirect': 'Ou continuer directement avec Google',
    'hero.connecting': 'Connexion à Google...',
    'lookup.badge': 'Annuaire des Portfolios Publics',
    'lookup.title': 'Vous avez le lien d’un créateur ?',
    'lookup.subtitle':
      'Entrez son identifiant ci-dessous pour ouvrir son portfolio publié sans connexion.',
    'lookup.button': 'Ouvrir le Portfolio',
    'auth.welcome': 'Bienvenue dans votre studio portfolio',
    'auth.subtitle':
      'Connectez-vous avec Google pour sauvegarder vos brouillons et publier votre lien /p/handle.',
    'auth.continueGoogle': 'Continuer avec Google',
    'auth.privacyTitle': 'Espace privé jusqu’à la publication',
    'auth.privacyDesc':
      'Vos brouillons et votre e-mail restent privés. Les visiteurs ne voient que ce que vous publiez.',
    'auth.securedBy': 'Sécurisé par Firebase Auth et Cloud Firestore',
    'ws.dashboard': 'Tableau de bord',
    'ws.profile': 'Éditeur de Profil',
    'ws.projects': 'Projets',
    'ws.preview': 'Aperçu en Direct',
    'ws.templates': 'Modèles',
    'ws.ai': 'Analyse IA',
    'ws.share': 'QR & Publication',
    'ws.workspace': 'Espace',
    'ws.unsaved': 'Brouillon non enregistré',
    'ws.signOut': 'Déconnexion',
    'ws.claimUrl': 'Réclamer URL',
    'ws.publishLive': 'Publier',
    'ws.syncLive': 'Mettre à jour',
    'ws.publishing': 'Publication...',
    'dash.welcome': 'Bon retour',
    'dash.subtitle':
      'Suivez ces 3 étapes rapides pour mettre votre portfolio en ligne.',
    'dash.editProfile': 'Modifier le Profil',
    'dash.livePreview': 'Aperçu en Direct',
    'dash.quickGuideTitle': 'Lancement Rapide en 3 Étapes',
    'dash.step1': 'Ajouter Nom & Titre',
    'dash.step2': 'Réclamer votre URL /p/handle',
    'dash.step3': 'Publier & Obtenir le QR',
    'dash.completion': 'Complétion du Profil',
    'dash.pubStatus': 'Statut de Publication',
    'dash.publishedLive': 'En Ligne & Public',
    'dash.privateDraft': 'Brouillon Privé',
    'dash.noSlug': 'Aucune URL publique réclamée',
    'dash.claimPublicUrl': 'Réclamer une URL Publique',
    'dash.metrics': 'Statistiques',
    'dash.projectsCount': 'Projets',
    'dash.featuredCount': 'En vedette',
    'dash.skillsCount': 'Compétences',
    'dash.recentProjects': 'Projets Récents',
    'dash.viewAll': 'Tout Voir',
    'dash.addFirstProject': 'Ajouter un Projet',
    'dash.miniPreview': 'Aperçu en Direct',
    'dash.fullPreview': 'Aperçu Complet',
    'prof.title': 'Éditeur de Profil',
    'prof.subtitle':
      'Définissez votre identité, réclamez votre URL /p/handle et enregistrez votre brouillon.',
    'prof.saveDraft': 'Enregistrer le Brouillon',
    'prof.savingDraft': 'Enregistrement...',
    'prof.urlTitle': 'Réclamer votre URL Publique',
    'prof.urlDesc':
      'Choisissez un identifiant unique pour votre lien et QR code, puis cliquez sur Réclamer URL.',
    'prof.checkAvailability': 'Vérifier',
    'prof.claimNow': 'Réclamer URL',
    'prof.claiming': 'Réclamation...',
    'prof.claimedBadge': 'Réclamée & Réservée',
    'prof.suggested': 'Suggestion :',
    'prof.useSuggested': 'Utiliser',
    'proj.title': 'Éditeur de Projets',
    'proj.subtitle':
      'Ajoutez vos études de cas, images de couverture et liens démo.',
    'proj.add': 'Ajouter un Projet',
    'proj.createFirst': 'Créer le Premier Projet',
    'share.title': 'Publication & Partage QR',
    'share.subtitle':
      'Réclamez votre lien, publiez en ligne et téléchargez votre QR code.',
    'share.claimTitle': 'Réclamez votre URL publique ici',
    'share.claimDesc':
      'Entrez un identifiant court et cliquez sur Réclamer URL pour activer votre lien et QR code.',
    'share.copyLink': 'Copier le Lien',
    'share.copied': 'Copié',
    'share.publishSite': 'Publier le Portfolio',
    'share.updateSite': 'Mettre à jour le Site',
    'share.openPublic': 'Ouvrir le Portfolio Public',
    'share.unpublish': 'Dépublier',
    'share.downloadPng': 'Télécharger PNG',
    'share.downloadSvg': 'Télécharger SVG',
    'pub.work': 'Projets',
    'pub.capabilities': 'Compétences',
    'pub.background': 'Parcours',
    'pub.contact': 'Contact',
    'pub.selectedProjects': 'Projets Sélectionnés',
    'pub.skillsTools': 'Compétences & Outils',
    'pub.experience': 'Expérience',
    'pub.education': 'Formation',
    'pub.allWork': 'Tous',
    'pub.featured': 'En vedette',
    'pub.details': 'Détails',
    'pub.liveDemo': 'Démo Live',
    'pub.sourceCode': 'Code Source',
    'pub.shareQr': 'Partager QR',
    'pub.downloadQr': 'Télécharger QR Code',
    'pub.builtWith': 'Créé avec FolioCraft',
    'pub.notFound': 'Portfolio introuvable',
    'pub.private': 'Ce portfolio est actuellement privé',
    'pub.backHome': 'Retour à FolioCraft',
    'ai.title': 'Analyse IA du Portfolio',
    'ai.subtitle':
      'Analysez votre profil, vos compétences et vos projets avec Gemini AI. Chaque modification nécessite votre validation.',
    'ai.analyze': 'Analyser le Portfolio',
    'ai.analyzing': 'Analyse...',
    'ai.reanalyze': 'Réanalyser',
    'ai.retry': 'Réessayer',
    'ai.errorTitle': 'Impossible de terminer l’analyse IA',
    'ai.summary': 'Résumé Éditorial',
    'ai.apply': 'Approuver & Appliquer',
    'ai.applied': 'Appliqué au Brouillon',
    'ai.dismiss': 'Ignorer',
    'ai.current': 'Actuel',
    'ai.suggested': 'Amélioration Suggérée',
    'ai.readyTitle': 'Prêt à analyser votre portfolio',
    'ai.readyDesc':
      'Cliquez sur « Analyser le Portfolio » pour évaluer votre titre, bio, compétences et projets. Rien ne change automatiquement.',
    'tpl.title': 'Modèles & Personnalisation',
    'tpl.saveTheme': 'Enregistrer le Thème',
  },
};

const STORAGE_KEY = 'foliocraft_language';

interface LanguageContextValue {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: 'en',
  setLanguage: () => {},
  t: (key: string) => TRANSLATIONS.en[key] ?? key,
});

function detectInitialLanguage(): AppLanguage {
  if (typeof window === 'undefined') return 'en';
  const saved = window.localStorage.getItem(STORAGE_KEY) as AppLanguage | null;
  if (saved && saved in TRANSLATIONS) return saved;
  const nav = (window.navigator.language || 'en').slice(0, 2).toLowerCase() as AppLanguage;
  if (nav in TRANSLATIONS) return nav;
  return 'en';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguage>(detectInitialLanguage);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
      document.documentElement.lang = language;
    } catch {
      // Ignore storage errors
    }
  }, [language]);

  const setLanguage = (lang: AppLanguage) => {
    setLanguageState(lang);
  };

  const t = (key: string): string => {
    return TRANSLATIONS[language]?.[key] ?? TRANSLATIONS.en[key] ?? key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useTranslation() {
  return useContext(LanguageContext);
}

export function LanguageSelector({ compact = false }: { compact?: boolean }) {
  const { language, setLanguage } = useTranslation();

  return (
    <div className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0b1124]/90 px-2.5 py-1.5 text-xs text-slate-200">
      <Globe className="h-3.5 w-3.5 text-sky-300 shrink-0" />
      <select
        aria-label="Select language"
        value={language}
        onChange={(e) => setLanguage(e.target.value as AppLanguage)}
        className="bg-transparent text-xs font-medium text-slate-200 focus:outline-none cursor-pointer"
      >
        {LANGUAGE_OPTIONS.map((opt) => (
          <option key={opt.code} value={opt.code} className="bg-[#090d18] text-white">
            {compact ? opt.code.toUpperCase() : opt.nativeLabel}
          </option>
        ))}
      </select>
    </div>
  );
}
