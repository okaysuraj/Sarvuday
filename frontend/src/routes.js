// Page imports and route permissions live together so navigation has one source of truth.
import { createElement, lazy } from 'react';
const Home = lazy(() => import('./pages/landing/Home'));
const Splash = lazy(() => import('./pages/landing/Splash'));
const Register = lazy(() => import('./components/auth/Register'));
const Login = lazy(() => import('./components/auth/Login'));
const ForgotPassword = lazy(() => import('./components/auth/ForgotPassword'));
const ResetPassword = lazy(() => import('./components/auth/ResetPassword'));
const RoleSelection = lazy(() => import('./pages/onboarding/RoleSelection'));
const BasicProfileSetup = lazy(() => import('./pages/onboarding/BasicProfileSetup'));
const AgeDemographics = lazy(() => import('./pages/onboarding/AgeDemographics'));
const SymptomsSelection = lazy(() => import('./pages/onboarding/SymptomsSelection'));
const StressFactors = lazy(() => import('./pages/onboarding/StressFactors'));
const HistoryIntake = lazy(() => import('./pages/onboarding/HistoryIntake'));
const ConsentAgreement = lazy(() => import('./pages/onboarding/ConsentAgreement'));
const Disclaimer = lazy(() => import('./pages/onboarding/Disclaimer'));
const EmergencyContact = lazy(() => import('./pages/onboarding/EmergencyContact'));
const PreferencesSetup = lazy(() => import('./pages/onboarding/PreferencesSetup'));
const Disorders = lazy(() => import('./pages/tracking/Disorders'));
const ApprovedCounsellors = lazy(() => import('./pages/counsellor/ApprovedCounsellors'));
const Assessments = lazy(() => import('./pages/tracking/Assessments'));
const ContactUs = lazy(() => import('./pages/landing/ContactUs'));
const About = lazy(() => import('./pages/landing/About'));
const PrivacyPolicy = lazy(() => import('./pages/landing/PrivacyPolicy'));
const Terms = lazy(() => import('./pages/landing/Terms'));
const NormalUserDashboard = lazy(() => import('./pages/dashboard/NormalUserDashboard'));
const Chat = lazy(() => import('./pages/chat/Chat'));
const VideoCallPage = lazy(() => import('./pages/chat/VideoCallPage'));
const CounsellorDashboard = lazy(() => import('./pages/counsellor/CounsellorDashboard'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const ContentModeration = lazy(() => import('./pages/admin/ContentModeration'));
const UserManagement = lazy(() => import('./pages/admin/UserManagement'));
const TherapistVerification = lazy(() => import('./pages/admin/TherapistVerification'));
const CrisisEventLog = lazy(() => import('./pages/admin/CrisisEventLog'));
const TherapistSearch = lazy(() => import('./pages/counsellor/TherapistSearch'));
const TherapistProfile = lazy(() => import('./pages/counsellor/TherapistProfile'));
const BookingType = lazy(() => import('./pages/booking/BookingType'));
const BookingSlot = lazy(() => import('./pages/booking/BookingSlot'));
const BookingPayment = lazy(() => import('./pages/booking/BookingPayment'));
const UserProfile = lazy(() => import('./pages/profile/UserProfile'));
const Notifications = lazy(() => import('./pages/dashboard/Notifications'));
const MyRecords = lazy(() => import('./pages/dashboard/MyRecords'));
const MoodTracker = lazy(() => import('./pages/tracking/MoodTracker'));
const MoodCheckIn = lazy(() => import('./pages/tracking/MoodCheckIn'));
const DailyJournal = lazy(() => import('./pages/tracking/DailyJournal'));
const AIChatHome = lazy(() => import('./pages/chat/AIChatHome'));
const AIChatSession = lazy(() => import('./pages/chat/AIChatSession'));
const AIMoodAnalysisResult = lazy(() => import('./pages/chat/AIMoodAnalysisResult'));
const AIRecommendations = lazy(() => import('./pages/chat/AIRecommendations'));
const AvailabilityManagement = lazy(() => import('./pages/settings/AvailabilityManagement'));
const PatientList = lazy(() => import('./pages/counsellor/PatientList'));
const EarningsDashboard = lazy(() => import('./pages/financial/EarningsDashboard'));
const EditProfile = lazy(() => import('./pages/profile/EditProfile'));
const AppointmentsList = lazy(() => import('./pages/booking/AppointmentsList'));
const WaitingRoom = lazy(() => import('./pages/chat/WaitingRoom'));
const SessionRoom = lazy(() => import('./pages/chat/SessionRoom'));
const SessionNotes = lazy(() => import('./pages/chat/SessionNotes'));
const SessionSummary = lazy(() => import('./pages/chat/SessionSummary'));
const CommunityFeed = lazy(() => import('./pages/community/CommunityFeed'));
const PostCreation = lazy(() => import('./pages/community/PostCreation'));
const SupportGroups = lazy(() => import('./pages/community/SupportGroups'));
const GroupChat = lazy(() => import('./pages/community/GroupChat'));
const TherapistReviews = lazy(() => import('./pages/counsellor/TherapistReviews'));
const SettingsLayout = lazy(() => import('./pages/settings/SettingsLayout'));
const PrivacySettings = lazy(() => import('./pages/settings/PrivacySettings'));
const ReminderSettings = lazy(() => import('./pages/settings/ReminderSettings'));
const AccountData = lazy(() => import('./pages/settings/AccountData'));
const Wallet = lazy(() => import('./pages/financial/Wallet'));
const Subscriptions = lazy(() => import('./pages/financial/Subscriptions'));
const EmergencyHelp = lazy(() => import('./pages/community/EmergencyHelp'));
const GoalTracking = lazy(() => import('./pages/tracking/GoalTracking'));
const SleepTracking = lazy(() => import('./pages/tracking/SleepTracking'));
const SleepMoodCorrelation = lazy(() => import('./pages/tracking/SleepMoodCorrelation'));
const MedicationPlan = lazy(() => import('./pages/tracking/MedicationPlan'));
const StressTriggerAnalysis = lazy(() => import('./pages/tracking/StressTriggerAnalysis'));
const TriggerStressFactors = lazy(() => import('./pages/tracking/TriggerStressFactors'));
const ProgressDashboard = lazy(() => import('./pages/tracking/ProgressDashboard'));
const WeeklyReport = lazy(() => import('./pages/tracking/WeeklyReport'));
const TodayMoodSnapshot = lazy(() => import('./pages/tracking/TodayMoodSnapshot'));
const MoodCalendar = lazy(() => import('./pages/tracking/MoodCalendar'));
const VoiceMoodJournal = lazy(() => import('./pages/tracking/VoiceMoodJournal'));
const WearableIntegration = lazy(() => import('./pages/tracking/WearableIntegration'));
const GuidedMeditation = lazy(() => import('./pages/tracking/GuidedMeditation'));
const Exercises = lazy(() => import('./pages/tracking/Exercises'));
const ExerciseDetail = lazy(() => import('./pages/tracking/ExerciseDetail'));
const BreathingExercise = lazy(() => import('./pages/tracking/BreathingExercise'));
const ThoughtReflection = lazy(() => import('./pages/tracking/ThoughtReflection'));
const EmotionWheel = lazy(() => import('./pages/tracking/EmotionWheel'));
const Prescriptions = lazy(() => import('./pages/tracking/Prescriptions'));
const PatientDetail = lazy(() => import('./pages/counsellor/PatientDetail'));
const TherapistVerificationDetail = lazy(() => import('./pages/admin/TherapistVerificationDetail'));
const AdminAnalytics = lazy(() => import('./pages/admin/AdminAnalytics'));
const SupportRequestsAdmin = lazy(() => import('./pages/admin/SupportRequestsAdmin'));
const DisordersCms = lazy(() => import('./pages/admin/DisordersCms'));
const AdminTeam = lazy(() => import('./pages/admin/AdminTeam'));
const LanguageSettings = lazy(() => import('./pages/settings/LanguageSettings'));
const AiCustomize = lazy(() => import('./pages/chat/AiCustomize'));
const RefundRequests = lazy(() => import('./pages/financial/RefundRequests'));
const RescheduleAppointment = lazy(() => import('./pages/booking/RescheduleAppointment'));
const ResearchParticipation = lazy(() => import('./pages/tracking/ResearchParticipation'));
const TherapistNotes = lazy(() => import('./pages/tracking/TherapistNotes'));
const CommunityGuidelines = lazy(() => import('./pages/community/CommunityGuidelines'));

const DeleteAccountRedirect = () =>
  createElement(Navigate, { to: '/settings/data', replace: true });

export const publicRoutes = [
  { path: '/', Page: Home },
  { path: '/splash', Page: Splash },
  { path: '/register', Page: Register },
  { path: '/login', Page: Login },
  { path: '/forgot-password', Page: ForgotPassword },
  { path: '/reset-password', Page: ResetPassword },
  { path: '/onboarding/role-selection', Page: RoleSelection },
  { path: '/onboarding/basic-profile', Page: BasicProfileSetup },
  { path: '/onboarding/age-demographics', Page: AgeDemographics },
  { path: '/onboarding/symptoms', Page: SymptomsSelection },
  { path: '/onboarding/stress-factors', Page: StressFactors },
  { path: '/onboarding/history', Page: HistoryIntake },
  { path: '/onboarding/consent', Page: ConsentAgreement },
  { path: '/onboarding/disclaimer', Page: Disclaimer },
  { path: '/onboarding/emergency-contact', Page: EmergencyContact },
  { path: '/onboarding/preferences', Page: PreferencesSetup },
  { path: '/disorders', Page: Disorders },
  { path: '/approved-counsellors', Page: ApprovedCounsellors },
  { path: '/counsellors', Page: ApprovedCounsellors },
  { path: '/assessments', Page: Assessments },
  { path: '/contact-us', Page: ContactUs },
  { path: '/contact', Page: ContactUs },
  { path: '/about', Page: About },
  { path: '/privacy', Page: PrivacyPolicy },
  { path: '/terms', Page: Terms },
  { path: '/emergency', Page: EmergencyHelp },
];

import { Navigate } from 'react-router-dom';
import { dashboardPath, getSession } from './utils/session';

const DashboardHomeRedirect = () =>
  createElement(Navigate, { to: dashboardPath(getSession()?.userType), replace: true });

export const dashboardRoutes = [
  { path: '/normal-user-dashboard/*', roles: ['normal_user'], Page: NormalUserDashboard },
  { path: '/chat', Page: Chat },
  { path: '/therapists', roles: ['normal_user'], Page: TherapistSearch },
  { path: '/therapists/:id', roles: ['normal_user'], Page: TherapistProfile },
  { path: '/booking/type', roles: ['normal_user'], Page: BookingType },
  { path: '/booking/slot', roles: ['normal_user'], Page: BookingSlot },
  { path: '/booking/payment', roles: ['normal_user'], Page: BookingPayment },
  { path: '/counsellors/:id/book', roles: ['normal_user'], Page: BookingSlot },
  { path: '/counsellors/:counsellorId/reviews', roles: ['normal_user'], Page: TherapistReviews },
  { path: '/appointments', roles: ['normal_user'], Page: AppointmentsList },
  { path: '/profile', Page: UserProfile },
  { path: '/profile/edit', Page: EditProfile },
  { path: '/notifications', Page: Notifications },
  { path: '/my-records', roles: ['normal_user'], Page: MyRecords },
  { path: '/mood-tracker', roles: ['normal_user'], Page: MoodTracker },
  { path: '/mood-tracker/add', roles: ['normal_user'], Page: MoodCheckIn },
  { path: '/journal', roles: ['normal_user'], Page: DailyJournal },
  { path: '/journal/analysis', roles: ['normal_user'], Page: AIMoodAnalysisResult },
  { path: '/insights', roles: ['normal_user'], Page: AIRecommendations },
  {
    path: '/counsellor-dashboard',
    roles: ['counsellor'],
    Page: CounsellorDashboard,
  },
  {
    path: '/counsellor-dashboard/patients',
    roles: ['counsellor'],
    Page: PatientList,
  },
  {
    path: '/counsellor-dashboard/patients/:id',
    roles: ['counsellor'],
    Page: PatientDetail,
  },
  { path: '/schedule', roles: ['counsellor'], Page: AvailabilityManagement },
  { path: '/earnings', roles: ['counsellor'], Page: EarningsDashboard },
  { path: '/ai-chat', roles: ['normal_user'], Page: AIChatHome },
  { path: '/ai-chat/session', roles: ['normal_user'], Page: AIChatSession },
  {
    path: '/counselling-session/:sessionId',
    roles: ['normal_user', 'counsellor'],
    Page: VideoCallPage,
  },
  {
    path: '/counsellor-dashboard/*',
    roles: ['counsellor'],
    Page: CounsellorDashboard,
  },
  { path: '/admin-dashboard/*', roles: ['admin'], Page: AdminDashboard },
  {
    path: '/admin-dashboard/moderation',
    roles: ['admin'],
    Page: ContentModeration,
  },
  { path: '/session/waiting', roles: ['normal_user'], Page: WaitingRoom },
  { path: '/session/:sessionId', roles: ['normal_user', 'counsellor'], Page: SessionRoom },
  { path: '/session/notes', roles: ['normal_user'], Page: SessionNotes },
  { path: '/session/summary', roles: ['normal_user'], Page: SessionSummary },
  { path: '/community', roles: ['normal_user'], Page: CommunityFeed },
  { path: '/community/new', roles: ['normal_user'], Page: PostCreation },
  { path: '/community/groups', roles: ['normal_user'], Page: SupportGroups },
  { path: '/community/groups/:groupId', roles: ['normal_user'], Page: GroupChat },
  { path: '/community/guidelines', roles: ['normal_user'], Page: CommunityGuidelines },
  {
    path: '/settings',
    Page: SettingsLayout,
    children: [
      { index: true, redirect: 'privacy' },
      { path: 'privacy', Page: PrivacySettings },
      { path: 'reminders', Page: ReminderSettings },
      { path: 'data', Page: AccountData },
      { path: 'language', Page: LanguageSettings },
    ],
  },
  { path: '/exercises', roles: ['normal_user'], Page: Exercises },
  { path: '/library', roles: ['normal_user'], Page: Exercises },
  { path: '/exercises/breathing', roles: ['normal_user'], Page: BreathingExercise },
  { path: '/exercises/cbt', roles: ['normal_user'], Page: ThoughtReflection },
  { path: '/therapy/cbt', roles: ['normal_user'], Page: ThoughtReflection },
  { path: '/exercises/:id', roles: ['normal_user'], Page: ExerciseDetail },
  { path: '/tracking/emotion-wheel', roles: ['normal_user'], Page: EmotionWheel },
  { path: '/prescriptions', roles: ['normal_user', 'counsellor'], Page: Prescriptions },
  { path: '/ai/customize', roles: ['normal_user'], Page: AiCustomize },
  { path: '/refunds', roles: ['normal_user'], Page: RefundRequests },
  { path: '/appointments/reschedule', roles: ['normal_user'], Page: RescheduleAppointment },
  { path: '/account/delete', Page: DeleteAccountRedirect },
  { path: '/research', roles: ['normal_user'], Page: ResearchParticipation },
  { path: '/therapist-notes', roles: ['normal_user', 'counsellor'], Page: TherapistNotes },
  { path: '/wallet', roles: ['normal_user'], Page: Wallet },
  { path: '/subscriptions', roles: ['normal_user'], Page: Subscriptions },
  { path: '/goals', roles: ['normal_user'], Page: GoalTracking },
  { path: '/sleep', roles: ['normal_user'], Page: SleepTracking },
  { path: '/sleep/correlation', roles: ['normal_user'], Page: SleepMoodCorrelation },
  { path: '/medication', roles: ['normal_user'], Page: MedicationPlan },
  { path: '/stress/analysis', roles: ['normal_user'], Page: StressTriggerAnalysis },
  { path: '/stress/factors', roles: ['normal_user'], Page: TriggerStressFactors },
  { path: '/progress', roles: ['normal_user'], Page: ProgressDashboard },
  { path: '/progress/weekly', roles: ['normal_user'], Page: WeeklyReport },
  { path: '/progress/today', roles: ['normal_user'], Page: TodayMoodSnapshot },
  { path: '/progress/calendar', roles: ['normal_user'], Page: MoodCalendar },
  { path: '/journal/voice', roles: ['normal_user'], Page: VoiceMoodJournal },
  { path: '/wearables', roles: ['normal_user'], Page: WearableIntegration },
  { path: '/meditation', roles: ['normal_user'], Page: GuidedMeditation },
  { path: '/dashboard', Page: DashboardHomeRedirect },
  { path: '/admin/users', roles: ['admin'], Page: UserManagement },
  { path: '/admin/analytics', roles: ['admin'], Page: AdminAnalytics },
  { path: '/admin/requests', roles: ['admin'], Page: SupportRequestsAdmin },
  { path: '/admin/disorders', roles: ['admin'], Page: DisordersCms },
  { path: '/admin/team', roles: ['admin'], Page: AdminTeam },
  { path: '/admin/moderation', roles: ['admin'], Page: ContentModeration },
  { path: '/admin/therapist-verification', roles: ['admin'], Page: TherapistVerification },
  {
    path: '/admin/therapist-verification/:id',
    roles: ['admin'],
    Page: TherapistVerificationDetail,
  },
  { path: '/admin/crisis-logs', roles: ['admin'], Page: CrisisEventLog },
];
