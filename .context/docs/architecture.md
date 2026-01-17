---
status: unfilled
generated: 2026-01-17
---

# Architecture Notes

Describe how the system is assembled and why the current design exists.

## System Architecture Overview

Summarize the top-level topology (monolith, modular service, microservices) and deployment model. Highlight how requests traverse the system and where control pivots between layers.

## Architectural Layers
### Config
Configuration and constants
- **Directories**: `.`, `src\config`
- **Symbols**: 18 total, 18 exported
- **Key exports**:
  - [`PricingTier`](src\config\pricing.ts#L6) (interface)
  - [`FAQItem`](src\config\pricing.ts#L18) (interface)
  - [`FoundersConfig`](src\config\pricing.ts#L23) (interface)
  - [`PricingConfig`](src\config\pricing.ts#L32) (interface)
  - [`formatPrice`](src\config\pricing.ts#L145) (function)
  - [`PlanType`](src\config\plans.ts#L21) (type)
  - [`PlanLimits`](src\config\plans.ts#L33) (interface)
  - [`LimitedResource`](src\config\plans.ts#L65) (type)
  - [`LimitStatus`](src\config\plans.ts#L76) (enum)
  - [`LimitCheckResult`](src\config\plans.ts#L82) (interface)
  - [`getSoftLimit`](src\config\plans.ts#L98) (function)
  - [`checkLimit`](src\config\plans.ts#L105) (function)
  - [`getPlanLimits`](src\config\plans.ts#L160) (function)
  - [`isInTrial`](src\config\plans.ts#L167) (function)
  - [`isInGracePeriod`](src\config\plans.ts#L176) (function)
  - [`calculateTrialEndDate`](src\config\plans.ts#L188) (function)
  - [`calculateGracePeriodEndDate`](src\config\plans.ts#L197) (function)
  - [`AssistantMessage`](src\config\assistant-knowledge.ts#L473) (type)

### Services
Business logic and orchestration
- **Directories**: `src\services`
- **Symbols**: 24 total, 21 exported
- **Key exports**:
  - [`WebhookProcessingResult`](src\services\webhook-idempotency-service.ts#L11) (interface)
  - [`WebhookIdempotencyService`](src\services\webhook-idempotency-service.ts#L22) (class)
  - [`getWebhookIdempotencyService`](src\services\webhook-idempotency-service.ts#L301) (function)
  - [`trackApartmentCreated`](src\services\usage-tracking-service.ts#L10) (function)
  - [`trackApartmentDeleted`](src\services\usage-tracking-service.ts#L33) (function)
  - [`trackAdminCreated`](src\services\usage-tracking-service.ts#L55) (function)
  - [`trackAdminDeleted`](src\services\usage-tracking-service.ts#L75) (function)
  - [`trackDeliveryCreated`](src\services\usage-tracking-service.ts#L95) (function)
  - [`resetMonthlyCounters`](src\services\usage-tracking-service.ts#L181) (function)
  - [`syncUsageCounters`](src\services\usage-tracking-service.ts#L205) (function)
  - [`syncAllUsageCounters`](src\services\usage-tracking-service.ts#L260) (function)
  - [`StripePlanService`](src\services\stripe-subscription-service.ts#L11) (class)
  - [`StripeSubscriptionService`](src\services\stripe-subscription-service.ts#L158) (class)
  - [`StripeWebhookService`](src\services\stripe-subscription-service.ts#L498) (class)
  - [`getStripePlanService`](src\services\stripe-subscription-service.ts#L850) (function)
  - [`getStripeSubscriptionService`](src\services\stripe-subscription-service.ts#L857) (function)
  - [`getStripeWebhookService`](src\services\stripe-subscription-service.ts#L864) (function)
  - [`BillingPeriod`](src\services\stripe-checkout-service.ts#L6) (type)
  - [`CheckoutMode`](src\services\stripe-checkout-service.ts#L7) (type)
  - [`StripeCheckoutService`](src\services\stripe-checkout-service.ts#L27) (class)
  - [`getStripeCheckoutService`](src\services\stripe-checkout-service.ts#L267) (function)

### Utils
Shared utilities and helpers
- **Directories**: `src\lib`, `src\lib\supabase`, `src\lib\__tests__`, `src\components\shared`
- **Symbols**: 187 total, 157 exported → depends on: Controllers
- **Key exports**:
  - [`DeliveryInput`](src\lib\validators.ts#L19) (type)
  - [`ApartmentInput`](src\lib\validators.ts#L49) (type)
  - [`LoginInput`](src\lib\validators.ts#L60) (type)
  - [`RegisterInput`](src\lib\validators.ts#L72) (type)
  - [`ForgotPasswordInput`](src\lib\validators.ts#L78) (type)
  - [`ResetPasswordInput`](src\lib\validators.ts#L89) (type)
  - [`ResidentInput`](src\lib\validators.ts#L103) (type)
  - [`CondominiumInput`](src\lib\validators.ts#L116) (type)
  - [`AdminRegisterInput`](src\lib\validators.ts#L129) (type)
  - [`ResidentRegisterInput`](src\lib\validators.ts#L142) (type)
  - [`QRCodeValidationInput`](src\lib\validators.ts#L152) (type)
  - [`DeliveryConfirmationInput`](src\lib\validators.ts#L164) (type)
  - [`cn`](src\lib\utils.ts#L7) (function)
  - [`formatDateBR`](src\lib\utils.ts#L14) (function)
  - [`formatDateTimeBR`](src\lib\utils.ts#L25) (function)
  - [`formatTime`](src\lib\utils.ts#L38) (function)
  - [`getRelativeTime`](src\lib\utils.ts#L48) (function)
  - [`truncate`](src\lib\utils.ts#L73) (function)
  - [`formatApartment`](src\lib\utils.ts#L81) (function)
  - [`formatPhone`](src\lib\utils.ts#L91) (function)
  - [`getDeliveryStatusColor`](src\lib\utils.ts#L108) (function)
  - [`getDeliveryStatusLabel`](src\lib\utils.ts#L124) (function)
  - [`getSizeTypeLabel`](src\lib\utils.ts#L140) (function)
  - [`sleep`](src\lib\utils.ts#L158) (function)
  - [`sanitizeFilename`](src\lib\utils.ts#L165) (function)
  - [`formatCurrency`](src\lib\utils.ts#L174) (function)
  - [`getSubscriptionLimits`](src\lib\subscription-limits.ts#L7) (function)
  - [`canCreateApartment`](src\lib\subscription-limits.ts#L46) (function)
  - [`canCreateAdmin`](src\lib\subscription-limits.ts#L67) (function)
  - [`canCreateDelivery`](src\lib\subscription-limits.ts#L89) (function)
  - [`hasFeature`](src\lib\subscription-limits.ts#L124) (function)
  - [`checkMultipleResources`](src\lib\subscription-limits.ts#L149) (function)
  - [`getUpgradeInfo`](src\lib\subscription-limits.ts#L172) (function)
  - [`getStripe`](src\lib\stripe.ts#L19) (function)
  - [`isStripeConfigured`](src\lib\stripe.ts#L27) (function)
  - [`formatPriceForStripe`](src\lib\stripe.ts#L32) (function)
  - [`formatPriceFromStripe`](src\lib\stripe.ts#L37) (function)
  - [`RetryConfig`](src\lib\retry.ts#L6) (interface)
  - [`withRetry`](src\lib\retry.ts#L83) (function)
  - [`CircuitBreaker`](src\lib\retry.ts#L149) (class)
  - [`RetryStrategy`](src\lib\retry-strategy.ts#L6) (type)
  - [`RetryConfig`](src\lib\retry-strategy.ts#L8) (interface)
  - [`RetryResult`](src\lib\retry-strategy.ts#L16) (interface)
  - [`RetryableError`](src\lib\retry-strategy.ts#L25) (interface)
  - [`isRetryableError`](src\lib\retry-strategy.ts#L33) (function)
  - [`calculateDelay`](src\lib\retry-strategy.ts#L92) (function)
  - [`withRetry`](src\lib\retry-strategy.ts#L138) (function)
  - [`withVisionRetry`](src\lib\retry-strategy.ts#L218) (function)
  - [`withOCRRetry`](src\lib\retry-strategy.ts#L234) (function)
  - [`withDualRetry`](src\lib\retry-strategy.ts#L250) (function)
  - [`ResidentJWTPayload`](src\lib\resident-jwt.ts#L14) (interface)
  - [`generateResidentToken`](src\lib\resident-jwt.ts#L42) (function)
  - [`verifyResidentToken`](src\lib\resident-jwt.ts#L56) (function)
  - [`isTokenExpired`](src\lib\resident-jwt.ts#L84) (function)
  - [`getTokenRemainingTime`](src\lib\resident-jwt.ts#L102) (function)
  - [`getResidentSession`](src\lib\resident-jwt.ts#L121) (function)
  - [`RateLimiter`](src\lib\rate-limiter.ts#L34) (class)
  - [`getClientIp`](src\lib\rate-limiter.ts#L205) (function)
  - [`applyRateLimit`](src\lib\rate-limiter.ts#L216) (function)
  - [`QRCodeData`](src\lib\qrcode.ts#L4) (interface)
  - [`generateUniqueQRCode`](src\lib\qrcode.ts#L14) (function)
  - [`generateQRCodeImage`](src\lib\qrcode.ts#L23) (function)
  - [`generateQRCodeSVG`](src\lib\qrcode.ts#L44) (function)
  - [`parseQRCodeData`](src\lib\qrcode.ts#L62) (function)
  - [`isValidQRCode`](src\lib\qrcode.ts#L87) (function)
  - [`extractQRCode`](src\lib\qrcode.ts#L110) (function)
  - [`createTenantPrisma`](src\lib\prisma.ts#L39) (function)
  - [`TenantPrismaClient`](src\lib\prisma.ts#L143) (type)
  - [`generateInvoicePDF`](src\lib\pdf-generator.ts#L31) (function)
  - [`downloadInvoicePDF`](src\lib\pdf-generator.ts#L312) (function)
  - [`ParallelResult`](src\lib\parallel-processor.ts#L8) (interface)
  - [`DualProcessingResult`](src\lib\parallel-processor.ts#L16) (interface)
  - [`calculateConfidenceScore`](src\lib\parallel-processor.ts#L29) (function)
  - [`processImageParallel`](src\lib\parallel-processor.ts#L58) (function)
  - [`processImageOptimal`](src\lib\parallel-processor.ts#L177) (function)
  - [`mergeResults`](src\lib\parallel-processor.ts#L277) (function)
  - [`OCRResult`](src\lib\ocr.ts#L3) (interface)
  - [`VisionResult`](src\lib\ocr.ts#L8) (interface)
  - [`extractTextFromImage`](src\lib\ocr.ts#L36) (function)
  - [`extractTrackingNumber`](src\lib\ocr.ts#L64) (function)
  - [`extractRecipientName`](src\lib\ocr.ts#L93) (function)
  - [`extractApartmentNumber`](src\lib\ocr.ts#L113) (function)
  - [`extractBlock`](src\lib\ocr.ts#L134) (function)
  - [`detectCarrier`](src\lib\ocr.ts#L152) (function)
  - [`estimateSize`](src\lib\ocr.ts#L182) (function)
  - [`extractCEP`](src\lib\ocr.ts#L209) (function)
  - [`extractStreetAddress`](src\lib\ocr.ts#L231) (function)
  - [`extractOrderNumber`](src\lib\ocr.ts#L257) (function)
  - [`extractSenderInfo`](src\lib\ocr.ts#L277) (function)
  - [`extractDataWithVision`](src\lib\ocr.ts#L310) (function)
  - [`createNotification`](src\lib\notifications.ts#L30) (function)
  - [`createNotifications`](src\lib\notifications.ts#L52) (function)
  - [`getNotifications`](src\lib\notifications.ts#L78) (function)
  - [`getUnreadCount`](src\lib\notifications.ts#L122) (function)
  - [`getNotificationById`](src\lib\notifications.ts#L139) (function)
  - [`getNotificationCounts`](src\lib\notifications.ts#L160) (function)
  - [`markAsRead`](src\lib\notifications.ts#L210) (function)
  - [`markManyAsRead`](src\lib\notifications.ts#L236) (function)
  - [`markAllAsRead`](src\lib\notifications.ts#L260) (function)
  - [`deleteNotification`](src\lib\notifications.ts#L287) (function)
  - [`deleteNotifications`](src\lib\notifications.ts#L310) (function)
  - [`cleanupOldNotifications`](src\lib\notifications.ts#L333) (function)
  - [`notifyDeliveryArrived`](src\lib\notifications.ts#L364) (function)
  - [`notifyDeliveryPickedUp`](src\lib\notifications.ts#L388) (function)
  - [`notifyDeliveryReminder`](src\lib\notifications.ts#L413) (function)
  - [`notifySubscriptionExpiring`](src\lib\notifications.ts#L437) (function)
  - [`notifyInvoicePaid`](src\lib\notifications.ts#L471) (function)
  - [`notifyInvoiceFailed`](src\lib\notifications.ts#L499) (function)
  - [`createSystemAnnouncement`](src\lib\notifications.ts#L527) (function)
  - [`getNotificationIcon`](src\lib\notifications.ts#L580) (function)
  - [`getNotificationColor`](src\lib\notifications.ts#L599) (function)
  - [`formatTimeAgo`](src\lib\notifications.ts#L612) (function)
  - [`MasterApiContext`](src\lib\master-auth.ts#L5) (type)
  - [`getMasterApiContext`](src\lib\master-auth.ts#L18) (function)
  - [`hasPermission`](src\lib\master-auth.ts#L69) (function)
  - [`logAuditAction`](src\lib\master-auth.ts#L76) (function)
  - [`createContextLogger`](src\lib\logger.ts#L49) (function)
  - [`logDuration`](src\lib\logger.ts#L84) (function)
  - [`logError`](src\lib\logger.ts#L101) (function)
  - [`CompressionTier`](src\lib\image-optimizer.ts#L6) (interface)
  - [`CompressionMetrics`](src\lib\image-optimizer.ts#L18) (interface)
  - [`compressImage`](src\lib\image-optimizer.ts#L30) (function)
  - [`selectOptimalTier`](src\lib\image-optimizer.ts#L95) (function)
  - [`compressImageWithFallback`](src\lib\image-optimizer.ts#L114) (function)
  - [`formatBytes`](src\lib\image-optimizer.ts#L149) (function)
  - [`SendDeliveryNotificationParams`](src\lib\email.ts#L21) (interface)
  - [`SendAccessCodeParams`](src\lib\email.ts#L34) (interface)
  - [`SendCodeRecoveryParams`](src\lib\email.ts#L43) (interface)
  - [`SendWelcomeEmailParams`](src\lib\email.ts#L52) (interface)
  - [`SendTrialExpirationParams`](src\lib\email.ts#L61) (interface)
  - [`sendDeliveryNotification`](src\lib\email.ts#L120) (function)
  - [`sendAccessCodeEmail`](src\lib\email.ts#L150) (function)
  - [`sendCodeRecoveryEmail`](src\lib\email.ts#L241) (function)
  - [`sendWelcomeEmail`](src\lib\email.ts#L333) (function)
  - [`sendTrialExpirationEmail`](src\lib\email.ts#L363) (function)
  - [`CacheEntry`](src\lib\cache-manager.ts#L8) (interface)
  - [`CacheStats`](src\lib\cache-manager.ts#L16) (interface)
  - [`getCacheManager`](src\lib\cache-manager.ts#L235) (function)
  - [`resetCache`](src\lib\cache-manager.ts#L246) (function)
  - [`withCache`](src\lib\cache-manager.ts#L257) (function)
  - [`AdminContext`](src\lib\auth-context.ts#L5) (type)
  - [`ResidentContext`](src\lib\auth-context.ts#L13) (type)
  - [`getAdminContext`](src\lib\auth-context.ts#L27) (function)
  - [`getResidentContext`](src\lib\auth-context.ts#L47) (function)
  - [`AddressData`](src\lib\address.ts#L20) (interface)
  - [`formatPhoneNumber`](src\lib\address.ts#L33) (function)
  - [`formatCEP`](src\lib\address.ts#L52) (function)
  - [`extractNumbers`](src\lib\address.ts#L67) (function)
  - [`fetchAddressFromCEP`](src\lib\address.ts#L76) (function)
  - [`isValidCEP`](src\lib\address.ts#L121) (function)
  - [`isValidPhoneNumber`](src\lib\address.ts#L131) (function)
  - [`createClient`](src\lib\supabase\server.ts#L4) (function)
  - [`createClient`](src\lib\supabase\client.ts#L3) (function)
  - [`StatusBadge`](src\components\shared\StatusBadge.tsx#L9) (function)
  - [`FormFieldProps`](src\components\shared\FormField.tsx#L5) (interface)
  - [`DashboardEntrance`](src\components\shared\DashboardEntrance.tsx#L30) (function)
  - [`DashboardEntranceItem`](src\components\shared\DashboardEntrance.tsx#L43) (function)

### Controllers
Request handling and routing
- **Directories**: `src\lib`, `src\app\api\plans`, `src\app\api\chat`, `src\app\master\api\users`, `src\app\master\api\subscriptions`, `src\app\master\api\settings`, `src\app\master\api\search`, `src\app\master\api\reports`, `src\app\master\api\plans`, `src\app\master\api\notifications`, `src\app\master\api\invoices`, `src\app\master\api\condominiums`, `src\app\master\api\audit`, `src\app\api\webhooks\stripe`, `src\app\api\resident\stats`, `src\app\api\resident\search`, `src\app\api\resident\scan`, `src\app\api\resident\notifications`, `src\app\api\resident\forgot-code`, `src\app\api\resident\deliveries`, `src\app\api\public\plans`, `src\app\api\cron\trial-expiration`, `src\app\api\cron\reset-usage`, `src\app\api\admin\subscription`, `src\app\api\admin\onboarding`, `src\app\admin\api\settings`, `src\app\admin\api\search`, `src\app\admin\api\notifications`, `src\app\admin\api\deliveries`, `src\app\admin\api\billing`, `src\app\admin\api\apartments`, `src\app\master\api\users\[id]`, `src\app\master\api\subscriptions\[id]`, `src\app\master\api\subscriptions\portal`, `src\app\master\api\subscriptions\checkout`, `src\app\master\api\reports\usage`, `src\app\master\api\reports\revenue`, `src\app\master\api\reports\growth`, `src\app\master\api\plans\[id]`, `src\app\master\api\plans\sync`, `src\app\master\api\notifications\[id]`, `src\app\master\api\invoices\[id]`, `src\app\master\api\dashboard\stats`, `src\app\master\api\condominiums\[id]`, `src\app\master\api\auth\check`, `src\app\master\api\audit\[id]`, `src\app\api\resident\scan\preview`, `src\app\api\resident\notifications\[id]`, `src\app\api\resident\auth\session`, `src\app\api\resident\auth\logout`, `src\app\api\resident\auth\login`, `src\app\api\admin\checkout\create`, `src\app\api\admin\billing\upgrade`, `src\app\api\admin\billing\sync`, `src\app\api\admin\billing\portal`, `src\app\api\admin\billing\plans`, `src\app\admin\api\notifications\[id]`, `src\app\admin\api\deliveries\__tests__`, `src\app\admin\api\deliveries\[id]`, `src\app\admin\api\deliveries\stats`, `src\app\admin\api\deliveries\scan-label`, `src\app\admin\api\auth\logout`, `src\app\admin\api\auth\check`, `src\app\admin\api\apartments\__tests__`, `src\app\admin\api\apartments\[id]`, `src\app\master\api\condominiums\[id]\subscription`, `src\app\api\admin\billing\invoices\[id]`, `src\app\admin\api\deliveries\[id]\notify`, `src\app\api`, `src\app\master\api`, `src\app\admin\api`
- **Symbols**: 136 total, 117 exported
- **Key exports**:
  - [`AdminApiContext`](src\lib\auth-api-context.ts#L5) (type)
  - [`ResidentApiContext`](src\lib\auth-api-context.ts#L11) (type)
  - [`getAdminApiContext`](src\lib\auth-api-context.ts#L22) (function)
  - [`getResidentApiContext`](src\lib\auth-api-context.ts#L70) (function)
  - [`GET`](src\app\api\plans\route.ts#L12) (function)
  - [`POST`](src\app\api\chat\route.ts#L13) (function)
  - [`GET`](src\app\master\api\users\route.ts#L14) (function)
  - [`POST`](src\app\master\api\users\route.ts#L79) (function)
  - [`GET`](src\app\master\api\subscriptions\route.ts#L8) (function)
  - [`POST`](src\app\master\api\subscriptions\route.ts#L75) (function)
  - [`GET`](src\app\master\api\settings\route.ts#L6) (function)
  - [`PUT`](src\app\master\api\settings\route.ts#L99) (function)
  - [`GET`](src\app\master\api\search\route.ts#L14) (function)
  - [`GET`](src\app\master\api\reports\route.ts#L6) (function)
  - [`GET`](src\app\master\api\plans\route.ts#L21) (function)
  - [`POST`](src\app\master\api\plans\route.ts#L52) (function)
  - [`GET`](src\app\master\api\notifications\route.ts#L15) (function)
  - [`POST`](src\app\master\api\notifications\route.ts#L81) (function)
  - [`PATCH`](src\app\master\api\notifications\route.ts#L189) (function)
  - [`GET`](src\app\master\api\invoices\route.ts#L16) (function)
  - [`POST`](src\app\master\api\invoices\route.ts#L92) (function)
  - [`GET`](src\app\master\api\condominiums\route.ts#L6) (function)
  - [`GET`](src\app\master\api\audit\route.ts#L6) (function)
  - [`POST`](src\app\api\webhooks\stripe\route.ts#L21) (function)
  - [`HEAD`](src\app\api\webhooks\stripe\route.ts#L214) (function)
  - [`GET`](src\app\api\webhooks\stripe\route.ts#L222) (function)
  - [`GET`](src\app\api\resident\stats\route.ts#L67) (function)
  - [`GET`](src\app\api\resident\search\route.ts#L10) (function)
  - [`POST`](src\app\api\resident\scan\route.ts#L11) (function)
  - [`GET`](src\app\api\resident\notifications\route.ts#L11) (function)
  - [`PATCH`](src\app\api\resident\notifications\route.ts#L57) (function)
  - [`POST`](src\app\api\resident\forgot-code\route.ts#L5) (function)
  - [`GET`](src\app\api\resident\deliveries\route.ts#L9) (function)
  - [`GET`](src\app\api\public\plans\route.ts#L25) (function)
  - [`POST`](src\app\api\cron\trial-expiration\route.ts#L35) (function)
  - [`GET`](src\app\api\cron\trial-expiration\route.ts#L179) (function)
  - [`GET`](src\app\api\cron\reset-usage\route.ts#L18) (function)
  - [`POST`](src\app\api\cron\reset-usage\route.ts#L59) (function)
  - [`GET`](src\app\api\admin\subscription\route.ts#L12) (function)
  - [`POST`](src\app\api\admin\onboarding\route.ts#L18) (function)
  - [`GET`](src\app\api\admin\onboarding\route.ts#L170) (function)
  - [`GET`](src\app\admin\api\settings\route.ts#L21) (function)
  - [`PATCH`](src\app\admin\api\settings\route.ts#L52) (function)
  - [`GET`](src\app\admin\api\search\route.ts#L12) (function)
  - [`GET`](src\app\admin\api\notifications\route.ts#L13) (function)
  - [`POST`](src\app\admin\api\notifications\route.ts#L68) (function)
  - [`PATCH`](src\app\admin\api\notifications\route.ts#L114) (function)
  - [`GET`](src\app\admin\api\deliveries\route.ts#L13) (function)
  - [`POST`](src\app\admin\api\deliveries\route.ts#L71) (function)
  - [`GET`](src\app\admin\api\billing\route.ts#L14) (function)
  - [`POST`](src\app\admin\api\billing\route.ts#L94) (function)
  - [`GET`](src\app\admin\api\apartments\route.ts#L28) (function)
  - [`POST`](src\app\admin\api\apartments\route.ts#L87) (function)
  - [`GET`](src\app\master\api\users\[id]\route.ts#L14) (function)
  - [`PUT`](src\app\master\api\users\[id]\route.ts#L69) (function)
  - [`DELETE`](src\app\master\api\users\[id]\route.ts#L135) (function)
  - [`GET`](src\app\master\api\subscriptions\[id]\route.ts#L12) (function)
  - [`PATCH`](src\app\master\api\subscriptions\[id]\route.ts#L63) (function)
  - [`DELETE`](src\app\master\api\subscriptions\[id]\route.ts#L177) (function)
  - [`POST`](src\app\master\api\subscriptions\portal\route.ts#L11) (function)
  - [`POST`](src\app\master\api\subscriptions\checkout\route.ts#L14) (function)
  - [`GET`](src\app\master\api\reports\usage\route.ts#L6) (function)
  - [`GET`](src\app\master\api\reports\revenue\route.ts#L6) (function)
  - [`GET`](src\app\master\api\reports\growth\route.ts#L6) (function)
  - [`GET`](src\app\master\api\plans\[id]\route.ts#L21) (function)
  - [`PUT`](src\app\master\api\plans\[id]\route.ts#L73) (function)
  - [`DELETE`](src\app\master\api\plans\[id]\route.ts#L154) (function)
  - [`POST`](src\app\master\api\plans\sync\route.ts#L12) (function)
  - [`GET`](src\app\master\api\notifications\[id]\route.ts#L15) (function)
  - [`PATCH`](src\app\master\api\notifications\[id]\route.ts#L55) (function)
  - [`DELETE`](src\app\master\api\notifications\[id]\route.ts#L95) (function)
  - [`GET`](src\app\master\api\invoices\[id]\route.ts#L13) (function)
  - [`PATCH`](src\app\master\api\invoices\[id]\route.ts#L59) (function)
  - [`DELETE`](src\app\master\api\invoices\[id]\route.ts#L139) (function)
  - [`GET`](src\app\master\api\dashboard\stats\route.ts#L5) (function)
  - [`GET`](src\app\master\api\condominiums\[id]\route.ts#L14) (function)
  - [`PUT`](src\app\master\api\condominiums\[id]\route.ts#L94) (function)
  - [`DELETE`](src\app\master\api\condominiums\[id]\route.ts#L161) (function)
  - [`GET`](src\app\master\api\auth\check\route.ts#L4) (function)
  - [`GET`](src\app\master\api\audit\[id]\route.ts#L6) (function)
  - [`POST`](src\app\api\resident\scan\preview\route.ts#L15) (function)
  - [`GET`](src\app\api\resident\notifications\[id]\route.ts#L15) (function)
  - [`PATCH`](src\app\api\resident\notifications\[id]\route.ts#L55) (function)
  - [`DELETE`](src\app\api\resident\notifications\[id]\route.ts#L95) (function)
  - [`ResidentSession`](src\app\api\resident\auth\session\route.ts#L6) (type)
  - [`GET`](src\app\api\resident\auth\session\route.ts#L8) (function)
  - [`POST`](src\app\api\resident\auth\logout\route.ts#L4) (function)
  - [`POST`](src\app\api\resident\auth\login\route.ts#L6) (function)
  - [`POST`](src\app\api\admin\checkout\create\route.ts#L23) (function)
  - [`GET`](src\app\api\admin\checkout\create\route.ts#L173) (function)
  - [`POST`](src\app\api\admin\billing\upgrade\route.ts#L19) (function)
  - [`GET`](src\app\api\admin\billing\upgrade\route.ts#L297) (function)
  - [`POST`](src\app\api\admin\billing\sync\route.ts#L24) (function)
  - [`GET`](src\app\api\admin\billing\sync\route.ts#L231) (function)
  - [`POST`](src\app\api\admin\billing\portal\route.ts#L14) (function)
  - [`GET`](src\app\api\admin\billing\plans\route.ts#L24) (function)
  - [`GET`](src\app\admin\api\notifications\[id]\route.ts#L15) (function)
  - [`PATCH`](src\app\admin\api\notifications\[id]\route.ts#L55) (function)
  - [`DELETE`](src\app\admin\api\notifications\[id]\route.ts#L95) (function)
  - [`GET`](src\app\admin\api\deliveries\[id]\route.ts#L18) (function)
  - [`PUT`](src\app\admin\api\deliveries\[id]\route.ts#L66) (function)
  - [`DELETE`](src\app\admin\api\deliveries\[id]\route.ts#L159) (function)
  - [`GET`](src\app\admin\api\deliveries\stats\route.ts#L5) (function)
  - [`POST`](src\app\admin\api\deliveries\scan-label\route.ts#L45) (function)
  - [`POST`](src\app\admin\api\auth\logout\route.ts#L4) (function)
  - [`GET`](src\app\admin\api\auth\check\route.ts#L5) (function)
  - [`GET`](src\app\admin\api\apartments\[id]\route.ts#L13) (function)
  - [`PUT`](src\app\admin\api\apartments\[id]\route.ts#L50) (function)
  - [`DELETE`](src\app\admin\api\apartments\[id]\route.ts#L137) (function)
  - [`POST`](src\app\master\api\condominiums\[id]\subscription\route.ts#L19) (function)
  - [`PUT`](src\app\master\api\condominiums\[id]\subscription\route.ts#L129) (function)
  - [`DELETE`](src\app\master\api\condominiums\[id]\subscription\route.ts#L218) (function)
  - [`GET`](src\app\api\admin\billing\invoices\[id]\route.ts#L18) (function)
  - [`POST`](src\app\admin\api\deliveries\[id]\notify\route.ts#L8) (function)
  - [`ApiLayout`](src\app\api\layout.tsx#L5) (function)
  - [`MasterApiLayout`](src\app\master\api\layout.tsx#L5) (function)
  - [`AdminApiLayout`](src\app\admin\api\layout.tsx#L5) (function)

### Components
UI components and views
- **Directories**: `src\components\pricing`, `src\components\chat`, `src\app`, `src\components\ui`, `src\components\resident`, `src\components\onboarding`, `src\components\master`, `src\components\admin`, `src\app\register`, `src\app\resident`, `src\app\pricing`, `src\app\master`, `src\app\logo-test`, `src\components\admin\billing`, `src\app\resident\scan`, `src\app\resident\login`, `src\app\resident\forgot-code`, `src\app\master\users`, `src\app\master\subscriptions`, `src\app\master\settings`, `src\app\master\reports`, `src\app\master\plans`, `src\app\master\login`, `src\app\master\invoices`, `src\app\master\dashboard`, `src\app\master\condominiums`, `src\app\master\audit`, `src\app\admin\reset-password`, `src\app\admin\register`, `src\app\admin\onboarding`, `src\app\admin\login`, `src\app\admin\forgot-password`, `src\app\admin\complete-registration`, `src\app\admin\(dashboard)`, `src\app\master\plans\[id]`, `src\app\master\plans\new`, `src\app\master\condominiums\[id]`, `src\app\admin\checkout\success`, `src\app\admin\checkout\error`, `src\app\admin\checkout\cancelled`, `src\app\admin\(dashboard)\settings`, `src\app\admin\(dashboard)\deliveries`, `src\app\admin\(dashboard)\billing`, `src\app\admin\(dashboard)\apartments`, `src\app\admin\(dashboard)\deliveries\[id]`, `src\app\admin\(dashboard)\deliveries\new`, `src\app\admin\(dashboard)\billing\upgrade`, `src\app\admin\(dashboard)\apartments\[id]`, `src\app\admin\(dashboard)\apartments\new`
- **Symbols**: 187 total, 34 exported
- **Key exports**:
  - [`TextareaProps`](src\components\ui\textarea.tsx#L5) (interface)
  - [`Skeleton`](src\components\ui\skeleton.tsx#L5) (function)
  - [`SkeletonCard`](src\components\ui\skeleton.tsx#L18) (function)
  - [`PremiumAnimatedLogo`](src\components\ui\PremiumAnimatedLogo.tsx#L13) (function)
  - [`InputProps`](src\components\ui\input.tsx#L4) (interface)
  - [`ButtonProps`](src\components\ui\button.tsx#L35) (interface)
  - [`BadgeProps`](src\components\ui\badge.tsx#L29) (interface)
  - [`UrgencyBanner`](src\components\resident\UrgencyBanner.tsx#L18) (function)
  - [`ResidentLayoutClient`](src\components\resident\ResidentLayoutClient.tsx#L22) (function)
  - [`checkSession`](src\components\resident\ResidentLayoutClient.tsx#L44) (function)
  - [`GamificationCard`](src\components\resident\GamificationCard.tsx#L22) (function)
  - [`Plan`](src\components\pricing\PricingTable.tsx#L11) (interface)
  - [`PricingCardProps`](src\components\pricing\PricingCard.tsx#L14) (interface)
  - [`FoundersBanner`](src\components\pricing\FoundersBanner.tsx#L9) (function)
  - [`BillingPeriod`](src\components\pricing\BillingPeriodToggle.tsx#L6) (type)
  - [`MasterHeader`](src\components\master\MasterHeader.tsx#L31) (function)
  - [`SupportCard`](src\components\admin\SupportCard.tsx#L5) (function)
  - [`QRCodeDisplay`](src\components\admin\QRCodeDisplay.tsx#L15) (function)
  - [`AdminLayoutClient`](src\components\admin\AdminLayoutClient.tsx#L16) (function)
  - [`MasterPage`](src\app\master\page.tsx#L3) (function)
  - [`LogoTestPage`](src\app\logo-test\page.tsx#L3) (function)
  - [`UpgradeSectionClient`](src\components\admin\billing\UpgradeSectionClient.tsx#L33) (function)
  - [`SubscriptionCard`](src\components\admin\billing\SubscriptionCard.tsx#L17) (function)
  - [`EditPlanPage`](src\app\master\plans\[id]\page.tsx#L28) (function)
  - [`fetchPlan`](src\app\master\plans\[id]\page.tsx#L35) (function)
  - [`NewPlanPage`](src\app\master\plans\new\page.tsx#L8) (function)
  - [`SettingsPage`](src\app\admin\(dashboard)\settings\page.tsx#L4) (function)
  - [`DeliveriesPage`](src\app\admin\(dashboard)\deliveries\page.tsx#L9) (function)
  - [`ApartmentsPage`](src\app\admin\(dashboard)\apartments\page.tsx#L9) (function)
  - [`NewDeliveryPage`](src\app\admin\(dashboard)\deliveries\new\page.tsx#L6) (function)
  - [`UpgradePage`](src\app\admin\(dashboard)\billing\upgrade\page.tsx#L8) (function)
  - [`PlanData`](src\app\admin\(dashboard)\billing\upgrade\page.tsx#L37) (type)
  - [`EditApartmentPage`](src\app\admin\(dashboard)\apartments\[id]\page.tsx#L12) (function)
  - [`NewApartmentPage`](src\app\admin\(dashboard)\apartments\new\page.tsx#L3) (function)


## Detected Design Patterns
| Pattern | Confidence | Locations | Description |
|---------|------------|-----------|-------------|
| Service Layer | 85% | `WebhookIdempotencyService` ([webhook-idempotency-service.ts](src\services\webhook-idempotency-service.ts)), `StripePlanService` ([stripe-subscription-service.ts](src\services\stripe-subscription-service.ts)), `StripeSubscriptionService` ([stripe-subscription-service.ts](src\services\stripe-subscription-service.ts)), `StripeWebhookService` ([stripe-subscription-service.ts](src\services\stripe-subscription-service.ts)), `StripeCheckoutService` ([stripe-checkout-service.ts](src\services\stripe-checkout-service.ts)) | Encapsulates business logic in service classes |

## Entry Points
- [`..\src\lib\supabase\server.ts`](..\src\lib\supabase\server.ts)
- [`..\src\components\pricing\index.ts`](..\src\components\pricing\index.ts)
- [`..\src\components\chat\index.ts`](..\src\components\chat\index.ts)

## Public API
| Symbol | Type | Location |
| --- | --- | --- |
| [`AddressData`](src\lib\address.ts#L20) | interface | src\lib\address.ts:20 |
| [`AdminApiContext`](src\lib\auth-api-context.ts#L5) | type | src\lib\auth-api-context.ts:5 |
| [`AdminApiLayout`](src\app\admin\api\layout.tsx#L5) | function | src\app\admin\api\layout.tsx:5 |
| [`AdminContext`](src\lib\auth-context.ts#L5) | type | src\lib\auth-context.ts:5 |
| [`AdminDashboardLayout`](src\app\admin\(dashboard)\layout.tsx#L7) | function | src\app\admin\(dashboard)\layout.tsx:7 |
| [`AdminDashboardLoading`](src\app\admin\(dashboard)\loading.tsx#L5) | function | src\app\admin\(dashboard)\loading.tsx:5 |
| [`AdminLayoutClient`](src\components\admin\AdminLayoutClient.tsx#L16) | function | src\components\admin\AdminLayoutClient.tsx:16 |
| [`AdminNotificationMeta`](src\types\notification.ts#L42) | interface | src\types\notification.ts:42 |
| [`AdminRegisterInput`](src\lib\validators.ts#L129) | type | src\lib\validators.ts:129 |
| [`AdminSearchResponse`](src\types\search.ts#L139) | interface | src\types\search.ts:139 |
| [`AdminSearchResult`](src\types\search.ts#L80) | interface | src\types\search.ts:80 |
| [`AdminSearchType`](src\types\search.ts#L101) | type | src\types\search.ts:101 |
| [`ApartmentInput`](src\lib\validators.ts#L49) | type | src\lib\validators.ts:49 |
| [`ApartmentNotificationMeta`](src\types\notification.ts#L36) | interface | src\types\notification.ts:36 |
| [`ApartmentSearchResult`](src\types\search.ts#L69) | interface | src\types\search.ts:69 |
| [`ApartmentsPage`](src\app\admin\(dashboard)\apartments\page.tsx#L9) | function | src\app\admin\(dashboard)\apartments\page.tsx:9 |
| [`ApiLayout`](src\app\api\layout.tsx#L5) | function | src\app\api\layout.tsx:5 |
| [`applyRateLimit`](src\lib\rate-limiter.ts#L216) | function | src\lib\rate-limiter.ts:216 |
| [`AssistantMessage`](src\config\assistant-knowledge.ts#L473) | type | src\config\assistant-knowledge.ts:473 |
| [`AuditSearchResult`](src\types\search.ts#L46) | interface | src\types\search.ts:46 |
| [`BadgeProps`](src\components\ui\badge.tsx#L29) | interface | src\components\ui\badge.tsx:29 |
| [`BillingPeriod`](src\services\stripe-checkout-service.ts#L6) | type | src\services\stripe-checkout-service.ts:6 |
| [`BillingPeriod`](src\components\pricing\BillingPeriodToggle.tsx#L6) | type | src\components\pricing\BillingPeriodToggle.tsx:6 |
| [`BulkCreateNotificationsInput`](src\types\notification.ts#L91) | interface | src\types\notification.ts:91 |
| [`ButtonProps`](src\components\ui\button.tsx#L35) | interface | src\components\ui\button.tsx:35 |
| [`CacheEntry`](src\lib\cache-manager.ts#L8) | interface | src\lib\cache-manager.ts:8 |
| [`CacheStats`](src\lib\cache-manager.ts#L16) | interface | src\lib\cache-manager.ts:16 |
| [`calculateConfidenceScore`](src\lib\parallel-processor.ts#L29) | function | src\lib\parallel-processor.ts:29 |
| [`calculateDelay`](src\lib\retry-strategy.ts#L92) | function | src\lib\retry-strategy.ts:92 |
| [`calculateGracePeriodEndDate`](src\config\plans.ts#L197) | function | src\config\plans.ts:197 |
| [`calculateTrialEndDate`](src\config\plans.ts#L188) | function | src\config\plans.ts:188 |
| [`canCreateAdmin`](src\lib\subscription-limits.ts#L67) | function | src\lib\subscription-limits.ts:67 |
| [`canCreateApartment`](src\lib\subscription-limits.ts#L46) | function | src\lib\subscription-limits.ts:46 |
| [`canCreateDelivery`](src\lib\subscription-limits.ts#L89) | function | src\lib\subscription-limits.ts:89 |
| [`checkAuth`](src\app\master\layout.tsx#L56) | function | src\app\master\layout.tsx:56 |
| [`checkLimit`](src\config\plans.ts#L105) | function | src\config\plans.ts:105 |
| [`checkMultipleResources`](src\lib\subscription-limits.ts#L149) | function | src\lib\subscription-limits.ts:149 |
| [`CheckoutMode`](src\services\stripe-checkout-service.ts#L7) | type | src\services\stripe-checkout-service.ts:7 |
| [`checkSession`](src\components\resident\ResidentLayoutClient.tsx#L44) | function | src\components\resident\ResidentLayoutClient.tsx:44 |
| [`CircuitBreaker`](src\lib\retry.ts#L149) | class | src\lib\retry.ts:149 |
| [`cleanupOldNotifications`](src\lib\notifications.ts#L333) | function | src\lib\notifications.ts:333 |
| [`cn`](src\lib\utils.ts#L7) | function | src\lib\utils.ts:7 |
| [`completeIncompleteRegistration`](src\app\admin\register\actions.ts#L228) | function | src\app\admin\register\actions.ts:228 |
| [`compressImage`](src\lib\image-optimizer.ts#L30) | function | src\lib\image-optimizer.ts:30 |
| [`compressImageWithFallback`](src\lib\image-optimizer.ts#L114) | function | src\lib\image-optimizer.ts:114 |
| [`CompressionMetrics`](src\lib\image-optimizer.ts#L18) | interface | src\lib\image-optimizer.ts:18 |
| [`CompressionTier`](src\types\scan.ts#L24) | interface | src\types\scan.ts:24 |
| [`CompressionTier`](src\lib\image-optimizer.ts#L6) | interface | src\lib\image-optimizer.ts:6 |
| [`CondominiumInput`](src\lib\validators.ts#L116) | type | src\lib\validators.ts:116 |
| [`CondominiumSearchResult`](src\types\search.ts#L7) | interface | src\types\search.ts:7 |
| [`createClient`](src\lib\supabase\server.ts#L4) | function | src\lib\supabase\server.ts:4 |
| [`createClient`](src\lib\supabase\client.ts#L3) | function | src\lib\supabase\client.ts:3 |
| [`createContextLogger`](src\lib\logger.ts#L49) | function | src\lib\logger.ts:49 |
| [`createNotification`](src\lib\notifications.ts#L30) | function | src\lib\notifications.ts:30 |
| [`CreateNotificationInput`](src\types\notification.ts#L79) | interface | src\types\notification.ts:79 |
| [`createNotifications`](src\lib\notifications.ts#L52) | function | src\lib\notifications.ts:52 |
| [`createSystemAnnouncement`](src\lib\notifications.ts#L527) | function | src\lib\notifications.ts:527 |
| [`createTenantPrisma`](src\lib\prisma.ts#L39) | function | src\lib\prisma.ts:39 |
| [`DashboardEntrance`](src\components\shared\DashboardEntrance.tsx#L30) | function | src\components\shared\DashboardEntrance.tsx:30 |
| [`DashboardEntranceItem`](src\components\shared\DashboardEntrance.tsx#L43) | function | src\components\shared\DashboardEntrance.tsx:43 |
| [`DELETE`](src\app\master\api\users\[id]\route.ts#L135) | function | src\app\master\api\users\[id]\route.ts:135 |
| [`DELETE`](src\app\master\api\subscriptions\[id]\route.ts#L177) | function | src\app\master\api\subscriptions\[id]\route.ts:177 |
| [`DELETE`](src\app\master\api\plans\[id]\route.ts#L154) | function | src\app\master\api\plans\[id]\route.ts:154 |
| [`DELETE`](src\app\master\api\notifications\[id]\route.ts#L95) | function | src\app\master\api\notifications\[id]\route.ts:95 |
| [`DELETE`](src\app\master\api\invoices\[id]\route.ts#L139) | function | src\app\master\api\invoices\[id]\route.ts:139 |
| [`DELETE`](src\app\master\api\condominiums\[id]\route.ts#L161) | function | src\app\master\api\condominiums\[id]\route.ts:161 |
| [`DELETE`](src\app\api\resident\notifications\[id]\route.ts#L95) | function | src\app\api\resident\notifications\[id]\route.ts:95 |
| [`DELETE`](src\app\admin\api\notifications\[id]\route.ts#L95) | function | src\app\admin\api\notifications\[id]\route.ts:95 |
| [`DELETE`](src\app\admin\api\deliveries\[id]\route.ts#L159) | function | src\app\admin\api\deliveries\[id]\route.ts:159 |
| [`DELETE`](src\app\admin\api\apartments\[id]\route.ts#L137) | function | src\app\admin\api\apartments\[id]\route.ts:137 |
| [`DELETE`](src\app\master\api\condominiums\[id]\subscription\route.ts#L218) | function | src\app\master\api\condominiums\[id]\subscription\route.ts:218 |
| [`deleteNotification`](src\lib\notifications.ts#L287) | function | src\lib\notifications.ts:287 |
| [`deleteNotifications`](src\lib\notifications.ts#L310) | function | src\lib\notifications.ts:310 |
| [`DeliveriesLoading`](src\app\admin\(dashboard)\deliveries\loading.tsx#L5) | function | src\app\admin\(dashboard)\deliveries\loading.tsx:5 |
| [`DeliveriesPage`](src\app\admin\(dashboard)\deliveries\page.tsx#L9) | function | src\app\admin\(dashboard)\deliveries\page.tsx:9 |
| [`DeliveryConfirmationInput`](src\lib\validators.ts#L164) | type | src\lib\validators.ts:164 |
| [`DeliveryInput`](src\lib\validators.ts#L19) | type | src\lib\validators.ts:19 |
| [`DeliveryNotificationMeta`](src\types\notification.ts#L29) | interface | src\types\notification.ts:29 |
| [`DeliverySearchResult`](src\types\search.ts#L57) | interface | src\types\search.ts:57 |
| [`detectCarrier`](src\lib\ocr.ts#L152) | function | src\lib\ocr.ts:152 |
| [`downloadInvoicePDF`](src\lib\pdf-generator.ts#L312) | function | src\lib\pdf-generator.ts:312 |
| [`DualProcessingResult`](src\lib\parallel-processor.ts#L16) | interface | src\lib\parallel-processor.ts:16 |
| [`EditApartmentPage`](src\app\admin\(dashboard)\apartments\[id]\page.tsx#L12) | function | src\app\admin\(dashboard)\apartments\[id]\page.tsx:12 |
| [`EditPlanPage`](src\app\master\plans\[id]\page.tsx#L28) | function | src\app\master\plans\[id]\page.tsx:28 |
| [`estimateSize`](src\lib\ocr.ts#L182) | function | src\lib\ocr.ts:182 |
| [`extractApartmentNumber`](src\lib\ocr.ts#L113) | function | src\lib\ocr.ts:113 |
| [`extractBlock`](src\lib\ocr.ts#L134) | function | src\lib\ocr.ts:134 |
| [`extractCEP`](src\lib\ocr.ts#L209) | function | src\lib\ocr.ts:209 |
| [`extractDataWithVision`](src\lib\ocr.ts#L310) | function | src\lib\ocr.ts:310 |
| [`extractNumbers`](src\lib\address.ts#L67) | function | src\lib\address.ts:67 |
| [`extractOrderNumber`](src\lib\ocr.ts#L257) | function | src\lib\ocr.ts:257 |
| [`extractQRCode`](src\lib\qrcode.ts#L110) | function | src\lib\qrcode.ts:110 |
| [`extractRecipientName`](src\lib\ocr.ts#L93) | function | src\lib\ocr.ts:93 |
| [`extractSenderInfo`](src\lib\ocr.ts#L277) | function | src\lib\ocr.ts:277 |
| [`extractStreetAddress`](src\lib\ocr.ts#L231) | function | src\lib\ocr.ts:231 |
| [`extractTextFromImage`](src\lib\ocr.ts#L36) | function | src\lib\ocr.ts:36 |
| [`extractTrackingNumber`](src\lib\ocr.ts#L64) | function | src\lib\ocr.ts:64 |
| [`FAQItem`](src\config\pricing.ts#L18) | interface | src\config\pricing.ts:18 |
| [`fetchAddressFromCEP`](src\lib\address.ts#L76) | function | src\lib\address.ts:76 |
| [`fetchPlan`](src\app\master\plans\[id]\page.tsx#L35) | function | src\app\master\plans\[id]\page.tsx:35 |
| [`ForgotPasswordInput`](src\lib\validators.ts#L78) | type | src\lib\validators.ts:78 |
| [`formatApartment`](src\lib\utils.ts#L81) | function | src\lib\utils.ts:81 |
| [`formatBytes`](src\lib\image-optimizer.ts#L149) | function | src\lib\image-optimizer.ts:149 |
| [`formatCEP`](src\lib\address.ts#L52) | function | src\lib\address.ts:52 |
| [`formatCurrency`](src\lib\utils.ts#L174) | function | src\lib\utils.ts:174 |
| [`formatDateBR`](src\lib\utils.ts#L14) | function | src\lib\utils.ts:14 |
| [`formatDateTimeBR`](src\lib\utils.ts#L25) | function | src\lib\utils.ts:25 |
| [`formatPhone`](src\lib\utils.ts#L91) | function | src\lib\utils.ts:91 |
| [`formatPhoneNumber`](src\lib\address.ts#L33) | function | src\lib\address.ts:33 |
| [`formatPrice`](src\config\pricing.ts#L145) | function | src\config\pricing.ts:145 |
| [`formatPriceForStripe`](src\lib\stripe.ts#L32) | function | src\lib\stripe.ts:32 |
| [`formatPriceFromStripe`](src\lib\stripe.ts#L37) | function | src\lib\stripe.ts:37 |
| [`formatTime`](src\lib\utils.ts#L38) | function | src\lib\utils.ts:38 |
| [`formatTimeAgo`](src\lib\notifications.ts#L612) | function | src\lib\notifications.ts:612 |
| [`FormFieldProps`](src\components\shared\FormField.tsx#L5) | interface | src\components\shared\FormField.tsx:5 |
| [`FoundersBanner`](src\components\pricing\FoundersBanner.tsx#L9) | function | src\components\pricing\FoundersBanner.tsx:9 |
| [`FoundersConfig`](src\config\pricing.ts#L23) | interface | src\config\pricing.ts:23 |
| [`GamificationCard`](src\components\resident\GamificationCard.tsx#L22) | function | src\components\resident\GamificationCard.tsx:22 |
| [`generateInvoicePDF`](src\lib\pdf-generator.ts#L31) | function | src\lib\pdf-generator.ts:31 |
| [`generateQRCodeImage`](src\lib\qrcode.ts#L23) | function | src\lib\qrcode.ts:23 |
| [`generateQRCodeSVG`](src\lib\qrcode.ts#L44) | function | src\lib\qrcode.ts:44 |
| [`generateResidentToken`](src\lib\resident-jwt.ts#L42) | function | src\lib\resident-jwt.ts:42 |
| [`generateUniqueQRCode`](src\lib\qrcode.ts#L14) | function | src\lib\qrcode.ts:14 |
| [`GET`](src\app\api\plans\route.ts#L12) | function | src\app\api\plans\route.ts:12 |
| [`GET`](src\app\master\api\users\route.ts#L14) | function | src\app\master\api\users\route.ts:14 |
| [`GET`](src\app\master\api\subscriptions\route.ts#L8) | function | src\app\master\api\subscriptions\route.ts:8 |
| [`GET`](src\app\master\api\settings\route.ts#L6) | function | src\app\master\api\settings\route.ts:6 |
| [`GET`](src\app\master\api\search\route.ts#L14) | function | src\app\master\api\search\route.ts:14 |
| [`GET`](src\app\master\api\reports\route.ts#L6) | function | src\app\master\api\reports\route.ts:6 |
| [`GET`](src\app\master\api\plans\route.ts#L21) | function | src\app\master\api\plans\route.ts:21 |
| [`GET`](src\app\master\api\notifications\route.ts#L15) | function | src\app\master\api\notifications\route.ts:15 |
| [`GET`](src\app\master\api\invoices\route.ts#L16) | function | src\app\master\api\invoices\route.ts:16 |
| [`GET`](src\app\master\api\condominiums\route.ts#L6) | function | src\app\master\api\condominiums\route.ts:6 |
| [`GET`](src\app\master\api\audit\route.ts#L6) | function | src\app\master\api\audit\route.ts:6 |
| [`GET`](src\app\api\webhooks\stripe\route.ts#L222) | function | src\app\api\webhooks\stripe\route.ts:222 |
| [`GET`](src\app\api\resident\stats\route.ts#L67) | function | src\app\api\resident\stats\route.ts:67 |
| [`GET`](src\app\api\resident\search\route.ts#L10) | function | src\app\api\resident\search\route.ts:10 |
| [`GET`](src\app\api\resident\notifications\route.ts#L11) | function | src\app\api\resident\notifications\route.ts:11 |
| [`GET`](src\app\api\resident\deliveries\route.ts#L9) | function | src\app\api\resident\deliveries\route.ts:9 |
| [`GET`](src\app\api\public\plans\route.ts#L25) | function | src\app\api\public\plans\route.ts:25 |
| [`GET`](src\app\api\cron\trial-expiration\route.ts#L179) | function | src\app\api\cron\trial-expiration\route.ts:179 |
| [`GET`](src\app\api\cron\reset-usage\route.ts#L18) | function | src\app\api\cron\reset-usage\route.ts:18 |
| [`GET`](src\app\api\admin\subscription\route.ts#L12) | function | src\app\api\admin\subscription\route.ts:12 |
| [`GET`](src\app\api\admin\onboarding\route.ts#L170) | function | src\app\api\admin\onboarding\route.ts:170 |
| [`GET`](src\app\admin\api\settings\route.ts#L21) | function | src\app\admin\api\settings\route.ts:21 |
| [`GET`](src\app\admin\api\search\route.ts#L12) | function | src\app\admin\api\search\route.ts:12 |
| [`GET`](src\app\admin\api\notifications\route.ts#L13) | function | src\app\admin\api\notifications\route.ts:13 |
| [`GET`](src\app\admin\api\deliveries\route.ts#L13) | function | src\app\admin\api\deliveries\route.ts:13 |
| [`GET`](src\app\admin\api\billing\route.ts#L14) | function | src\app\admin\api\billing\route.ts:14 |
| [`GET`](src\app\admin\api\apartments\route.ts#L28) | function | src\app\admin\api\apartments\route.ts:28 |
| [`GET`](src\app\master\api\users\[id]\route.ts#L14) | function | src\app\master\api\users\[id]\route.ts:14 |
| [`GET`](src\app\master\api\subscriptions\[id]\route.ts#L12) | function | src\app\master\api\subscriptions\[id]\route.ts:12 |
| [`GET`](src\app\master\api\reports\usage\route.ts#L6) | function | src\app\master\api\reports\usage\route.ts:6 |
| [`GET`](src\app\master\api\reports\revenue\route.ts#L6) | function | src\app\master\api\reports\revenue\route.ts:6 |
| [`GET`](src\app\master\api\reports\growth\route.ts#L6) | function | src\app\master\api\reports\growth\route.ts:6 |
| [`GET`](src\app\master\api\plans\[id]\route.ts#L21) | function | src\app\master\api\plans\[id]\route.ts:21 |
| [`GET`](src\app\master\api\notifications\[id]\route.ts#L15) | function | src\app\master\api\notifications\[id]\route.ts:15 |
| [`GET`](src\app\master\api\invoices\[id]\route.ts#L13) | function | src\app\master\api\invoices\[id]\route.ts:13 |
| [`GET`](src\app\master\api\dashboard\stats\route.ts#L5) | function | src\app\master\api\dashboard\stats\route.ts:5 |
| [`GET`](src\app\master\api\condominiums\[id]\route.ts#L14) | function | src\app\master\api\condominiums\[id]\route.ts:14 |
| [`GET`](src\app\master\api\auth\check\route.ts#L4) | function | src\app\master\api\auth\check\route.ts:4 |
| [`GET`](src\app\master\api\audit\[id]\route.ts#L6) | function | src\app\master\api\audit\[id]\route.ts:6 |
| [`GET`](src\app\api\resident\notifications\[id]\route.ts#L15) | function | src\app\api\resident\notifications\[id]\route.ts:15 |
| [`GET`](src\app\api\resident\auth\session\route.ts#L8) | function | src\app\api\resident\auth\session\route.ts:8 |
| [`GET`](src\app\api\admin\checkout\create\route.ts#L173) | function | src\app\api\admin\checkout\create\route.ts:173 |
| [`GET`](src\app\api\admin\billing\upgrade\route.ts#L297) | function | src\app\api\admin\billing\upgrade\route.ts:297 |
| [`GET`](src\app\api\admin\billing\sync\route.ts#L231) | function | src\app\api\admin\billing\sync\route.ts:231 |
| [`GET`](src\app\api\admin\billing\plans\route.ts#L24) | function | src\app\api\admin\billing\plans\route.ts:24 |
| [`GET`](src\app\admin\api\notifications\[id]\route.ts#L15) | function | src\app\admin\api\notifications\[id]\route.ts:15 |
| [`GET`](src\app\admin\api\deliveries\[id]\route.ts#L18) | function | src\app\admin\api\deliveries\[id]\route.ts:18 |
| [`GET`](src\app\admin\api\deliveries\stats\route.ts#L5) | function | src\app\admin\api\deliveries\stats\route.ts:5 |
| [`GET`](src\app\admin\api\auth\check\route.ts#L5) | function | src\app\admin\api\auth\check\route.ts:5 |
| [`GET`](src\app\admin\api\apartments\[id]\route.ts#L13) | function | src\app\admin\api\apartments\[id]\route.ts:13 |
| [`GET`](src\app\api\admin\billing\invoices\[id]\route.ts#L18) | function | src\app\api\admin\billing\invoices\[id]\route.ts:18 |
| [`getAdminApiContext`](src\lib\auth-api-context.ts#L22) | function | src\lib\auth-api-context.ts:22 |
| [`getAdminContext`](src\lib\auth-context.ts#L27) | function | src\lib\auth-context.ts:27 |
| [`getCacheManager`](src\lib\cache-manager.ts#L235) | function | src\lib\cache-manager.ts:235 |
| [`getClientIp`](src\lib\rate-limiter.ts#L205) | function | src\lib\rate-limiter.ts:205 |
| [`getDeliveryStatusColor`](src\lib\utils.ts#L108) | function | src\lib\utils.ts:108 |
| [`getDeliveryStatusLabel`](src\lib\utils.ts#L124) | function | src\lib\utils.ts:124 |
| [`getMasterApiContext`](src\lib\master-auth.ts#L18) | function | src\lib\master-auth.ts:18 |
| [`getNotificationById`](src\lib\notifications.ts#L139) | function | src\lib\notifications.ts:139 |
| [`getNotificationColor`](src\lib\notifications.ts#L599) | function | src\lib\notifications.ts:599 |
| [`getNotificationCounts`](src\lib\notifications.ts#L160) | function | src\lib\notifications.ts:160 |
| [`getNotificationIcon`](src\lib\notifications.ts#L580) | function | src\lib\notifications.ts:580 |
| [`getNotifications`](src\lib\notifications.ts#L78) | function | src\lib\notifications.ts:78 |
| [`getPlanLimits`](src\config\plans.ts#L160) | function | src\config\plans.ts:160 |
| [`getRelativeTime`](src\lib\utils.ts#L48) | function | src\lib\utils.ts:48 |
| [`getResidentApiContext`](src\lib\auth-api-context.ts#L70) | function | src\lib\auth-api-context.ts:70 |
| [`getResidentContext`](src\lib\auth-context.ts#L47) | function | src\lib\auth-context.ts:47 |
| [`getResidentSession`](src\lib\resident-jwt.ts#L121) | function | src\lib\resident-jwt.ts:121 |
| [`getSearchResultIcon`](src\types\search.ts#L220) | function | src\types\search.ts:220 |
| [`getSearchResultLink`](src\types\search.ts#L235) | function | src\types\search.ts:235 |
| [`getSizeTypeLabel`](src\lib\utils.ts#L140) | function | src\lib\utils.ts:140 |
| [`getSoftLimit`](src\config\plans.ts#L98) | function | src\config\plans.ts:98 |
| [`getStripe`](src\lib\stripe.ts#L19) | function | src\lib\stripe.ts:19 |
| [`getStripeCheckoutService`](src\services\stripe-checkout-service.ts#L267) | function | src\services\stripe-checkout-service.ts:267 |
| [`getStripePlanService`](src\services\stripe-subscription-service.ts#L850) | function | src\services\stripe-subscription-service.ts:850 |
| [`getStripeSubscriptionService`](src\services\stripe-subscription-service.ts#L857) | function | src\services\stripe-subscription-service.ts:857 |
| [`getStripeWebhookService`](src\services\stripe-subscription-service.ts#L864) | function | src\services\stripe-subscription-service.ts:864 |
| [`getSubscriptionLimits`](src\lib\subscription-limits.ts#L7) | function | src\lib\subscription-limits.ts:7 |
| [`getTokenRemainingTime`](src\lib\resident-jwt.ts#L102) | function | src\lib\resident-jwt.ts:102 |
| [`getUnreadCount`](src\lib\notifications.ts#L122) | function | src\lib\notifications.ts:122 |
| [`getUpgradeInfo`](src\lib\subscription-limits.ts#L172) | function | src\lib\subscription-limits.ts:172 |
| [`getWebhookIdempotencyService`](src\services\webhook-idempotency-service.ts#L301) | function | src\services\webhook-idempotency-service.ts:301 |
| [`hasFeature`](src\lib\subscription-limits.ts#L124) | function | src\lib\subscription-limits.ts:124 |
| [`hasPermission`](src\lib\master-auth.ts#L69) | function | src\lib\master-auth.ts:69 |
| [`HEAD`](src\app\api\webhooks\stripe\route.ts#L214) | function | src\app\api\webhooks\stripe\route.ts:214 |
| [`InputProps`](src\components\ui\input.tsx#L4) | interface | src\components\ui\input.tsx:4 |
| [`InvoiceListItem`](src\types\billing.ts#L13) | type | src\types\billing.ts:13 |
| [`InvoiceNotificationMeta`](src\types\notification.ts#L56) | interface | src\types\notification.ts:56 |
| [`InvoiceSearchResult`](src\types\search.ts#L26) | interface | src\types\search.ts:26 |
| [`isAdminMeta`](src\types\notification.ts#L179) | function | src\types\notification.ts:179 |
| [`isAdminResult`](src\types\search.ts#L215) | function | src\types\search.ts:215 |
| [`isApartmentMeta`](src\types\notification.ts#L175) | function | src\types\notification.ts:175 |
| [`isApartmentResult`](src\types\search.ts#L211) | function | src\types\search.ts:211 |
| [`isAuditResult`](src\types\search.ts#L203) | function | src\types\search.ts:203 |
| [`isCondominiumResult`](src\types\search.ts#L187) | function | src\types\search.ts:187 |
| [`isDeliveryMeta`](src\types\notification.ts#L171) | function | src\types\notification.ts:171 |
| [`isDeliveryResult`](src\types\search.ts#L207) | function | src\types\search.ts:207 |
| [`isInGracePeriod`](src\config\plans.ts#L176) | function | src\config\plans.ts:176 |
| [`isInTrial`](src\config\plans.ts#L167) | function | src\config\plans.ts:167 |
| [`isInvoiceMeta`](src\types\notification.ts#L187) | function | src\types\notification.ts:187 |
| [`isInvoiceResult`](src\types\search.ts#L195) | function | src\types\search.ts:195 |
| [`isPlanResult`](src\types\search.ts#L191) | function | src\types\search.ts:191 |
| [`isRetryableError`](src\lib\retry-strategy.ts#L33) | function | src\lib\retry-strategy.ts:33 |
| [`isStripeConfigured`](src\lib\stripe.ts#L27) | function | src\lib\stripe.ts:27 |
| [`isSubscriptionMeta`](src\types\notification.ts#L183) | function | src\types\notification.ts:183 |
| [`isSystemAnnouncementMeta`](src\types\notification.ts#L191) | function | src\types\notification.ts:191 |
| [`isTokenExpired`](src\lib\resident-jwt.ts#L84) | function | src\lib\resident-jwt.ts:84 |
| [`isUserResult`](src\types\search.ts#L199) | function | src\types\search.ts:199 |
| [`isValidCEP`](src\lib\address.ts#L121) | function | src\lib\address.ts:121 |
| [`isValidPhoneNumber`](src\lib\address.ts#L131) | function | src\lib\address.ts:131 |
| [`isValidQRCode`](src\lib\qrcode.ts#L87) | function | src\lib\qrcode.ts:87 |
| [`LimitCheckResult`](src\config\plans.ts#L82) | interface | src\config\plans.ts:82 |
| [`LimitedResource`](src\config\plans.ts#L65) | type | src\config\plans.ts:65 |
| [`logAuditAction`](src\lib\master-auth.ts#L76) | function | src\lib\master-auth.ts:76 |
| [`logDuration`](src\lib\logger.ts#L84) | function | src\lib\logger.ts:84 |
| [`logError`](src\lib\logger.ts#L101) | function | src\lib\logger.ts:101 |
| [`loginAction`](src\app\admin\login\actions.ts#L14) | function | src\app\admin\login\actions.ts:14 |
| [`LoginInput`](src\lib\validators.ts#L60) | type | src\lib\validators.ts:60 |
| [`LoginState`](src\app\admin\login\actions.ts#L9) | type | src\app\admin\login\actions.ts:9 |
| [`LogoTestPage`](src\app\logo-test\page.tsx#L3) | function | src\app\logo-test\page.tsx:3 |
| [`markAllAsRead`](src\lib\notifications.ts#L260) | function | src\lib\notifications.ts:260 |
| [`markAsRead`](src\lib\notifications.ts#L210) | function | src\lib\notifications.ts:210 |
| [`MarkAsReadResponse`](src\types\notification.ts#L145) | interface | src\types\notification.ts:145 |
| [`markManyAsRead`](src\lib\notifications.ts#L236) | function | src\lib\notifications.ts:236 |
| [`MasterApiContext`](src\lib\master-auth.ts#L5) | type | src\lib\master-auth.ts:5 |
| [`MasterApiLayout`](src\app\master\api\layout.tsx#L5) | function | src\app\master\api\layout.tsx:5 |
| [`MasterHeader`](src\components\master\MasterHeader.tsx#L31) | function | src\components\master\MasterHeader.tsx:31 |
| [`MasterLayout`](src\app\master\layout.tsx#L18) | function | src\app\master\layout.tsx:18 |
| [`MasterPage`](src\app\master\page.tsx#L3) | function | src\app\master\page.tsx:3 |
| [`MasterSearchResponse`](src\types\search.ts#L122) | interface | src\types\search.ts:122 |
| [`MasterSearchType`](src\types\search.ts#L100) | type | src\types\search.ts:100 |
| [`mergeResults`](src\lib\parallel-processor.ts#L277) | function | src\lib\parallel-processor.ts:277 |
| [`middleware`](src\middleware.ts#L4) | function | src\middleware.ts:4 |
| [`NewApartmentPage`](src\app\admin\(dashboard)\apartments\new\page.tsx#L3) | function | src\app\admin\(dashboard)\apartments\new\page.tsx:3 |
| [`NewDeliveryPage`](src\app\admin\(dashboard)\deliveries\new\page.tsx#L6) | function | src\app\admin\(dashboard)\deliveries\new\page.tsx:6 |
| [`NewPlanPage`](src\app\master\plans\new\page.tsx#L8) | function | src\app\master\plans\new\page.tsx:8 |
| [`Notification`](src\types\notification.ts#L21) | type | src\types\notification.ts:21 |
| [`NotificationCounts`](src\types\notification.ts#L124) | interface | src\types\notification.ts:124 |
| [`NotificationEvent`](src\types\notification.ts#L152) | interface | src\types\notification.ts:152 |
| [`NotificationFilters`](src\types\notification.ts#L96) | interface | src\types\notification.ts:96 |
| [`NotificationMetadata`](src\types\notification.ts#L70) | type | src\types\notification.ts:70 |
| [`NotificationPreferences`](src\types\notification.ts#L159) | interface | src\types\notification.ts:159 |
| [`NotificationResponse`](src\types\notification.ts#L133) | interface | src\types\notification.ts:133 |
| [`NotificationsListResponse`](src\types\notification.ts#L139) | interface | src\types\notification.ts:139 |
| [`NotificationWithMeta`](src\types\notification.ts#L24) | interface | src\types\notification.ts:24 |
| [`notifyDeliveryArrived`](src\lib\notifications.ts#L364) | function | src\lib\notifications.ts:364 |
| [`notifyDeliveryPickedUp`](src\lib\notifications.ts#L388) | function | src\lib\notifications.ts:388 |
| [`notifyDeliveryReminder`](src\lib\notifications.ts#L413) | function | src\lib\notifications.ts:413 |
| [`notifyInvoiceFailed`](src\lib\notifications.ts#L499) | function | src\lib\notifications.ts:499 |
| [`notifyInvoicePaid`](src\lib\notifications.ts#L471) | function | src\lib\notifications.ts:471 |
| [`notifySubscriptionExpiring`](src\lib\notifications.ts#L437) | function | src\lib\notifications.ts:437 |
| [`OCRResult`](src\lib\ocr.ts#L3) | interface | src\lib\ocr.ts:3 |
| [`PaginatedNotifications`](src\types\notification.ts#L114) | interface | src\types\notification.ts:114 |
| [`PaginationOptions`](src\types\notification.ts#L107) | interface | src\types\notification.ts:107 |
| [`ParallelResult`](src\types\scan.ts#L38) | interface | src\types\scan.ts:38 |
| [`ParallelResult`](src\lib\parallel-processor.ts#L8) | interface | src\lib\parallel-processor.ts:8 |
| [`parseQRCodeData`](src\lib\qrcode.ts#L62) | function | src\lib\qrcode.ts:62 |
| [`PATCH`](src\app\master\api\notifications\route.ts#L189) | function | src\app\master\api\notifications\route.ts:189 |
| [`PATCH`](src\app\api\resident\notifications\route.ts#L57) | function | src\app\api\resident\notifications\route.ts:57 |
| [`PATCH`](src\app\admin\api\settings\route.ts#L52) | function | src\app\admin\api\settings\route.ts:52 |
| [`PATCH`](src\app\admin\api\notifications\route.ts#L114) | function | src\app\admin\api\notifications\route.ts:114 |
| [`PATCH`](src\app\master\api\subscriptions\[id]\route.ts#L63) | function | src\app\master\api\subscriptions\[id]\route.ts:63 |
| [`PATCH`](src\app\master\api\notifications\[id]\route.ts#L55) | function | src\app\master\api\notifications\[id]\route.ts:55 |
| [`PATCH`](src\app\master\api\invoices\[id]\route.ts#L59) | function | src\app\master\api\invoices\[id]\route.ts:59 |
| [`PATCH`](src\app\api\resident\notifications\[id]\route.ts#L55) | function | src\app\api\resident\notifications\[id]\route.ts:55 |
| [`PATCH`](src\app\admin\api\notifications\[id]\route.ts#L55) | function | src\app\admin\api\notifications\[id]\route.ts:55 |
| [`Plan`](src\components\pricing\PricingTable.tsx#L11) | interface | src\components\pricing\PricingTable.tsx:11 |
| [`PlanData`](src\app\admin\(dashboard)\billing\upgrade\page.tsx#L37) | type | src\app\admin\(dashboard)\billing\upgrade\page.tsx:37 |
| [`PlanLimits`](src\config\plans.ts#L33) | interface | src\config\plans.ts:33 |
| [`PlanSearchResult`](src\types\search.ts#L16) | interface | src\types\search.ts:16 |
| [`PlanType`](src\config\plans.ts#L21) | type | src\config\plans.ts:21 |
| [`POST`](src\app\api\chat\route.ts#L13) | function | src\app\api\chat\route.ts:13 |
| [`POST`](src\app\master\api\users\route.ts#L79) | function | src\app\master\api\users\route.ts:79 |
| [`POST`](src\app\master\api\subscriptions\route.ts#L75) | function | src\app\master\api\subscriptions\route.ts:75 |
| [`POST`](src\app\master\api\plans\route.ts#L52) | function | src\app\master\api\plans\route.ts:52 |
| [`POST`](src\app\master\api\notifications\route.ts#L81) | function | src\app\master\api\notifications\route.ts:81 |
| [`POST`](src\app\master\api\invoices\route.ts#L92) | function | src\app\master\api\invoices\route.ts:92 |
| [`POST`](src\app\api\webhooks\stripe\route.ts#L21) | function | src\app\api\webhooks\stripe\route.ts:21 |
| [`POST`](src\app\api\resident\scan\route.ts#L11) | function | src\app\api\resident\scan\route.ts:11 |
| [`POST`](src\app\api\resident\forgot-code\route.ts#L5) | function | src\app\api\resident\forgot-code\route.ts:5 |
| [`POST`](src\app\api\cron\trial-expiration\route.ts#L35) | function | src\app\api\cron\trial-expiration\route.ts:35 |
| [`POST`](src\app\api\cron\reset-usage\route.ts#L59) | function | src\app\api\cron\reset-usage\route.ts:59 |
| [`POST`](src\app\api\admin\onboarding\route.ts#L18) | function | src\app\api\admin\onboarding\route.ts:18 |
| [`POST`](src\app\admin\api\notifications\route.ts#L68) | function | src\app\admin\api\notifications\route.ts:68 |
| [`POST`](src\app\admin\api\deliveries\route.ts#L71) | function | src\app\admin\api\deliveries\route.ts:71 |
| [`POST`](src\app\admin\api\billing\route.ts#L94) | function | src\app\admin\api\billing\route.ts:94 |
| [`POST`](src\app\admin\api\apartments\route.ts#L87) | function | src\app\admin\api\apartments\route.ts:87 |
| [`POST`](src\app\master\api\subscriptions\portal\route.ts#L11) | function | src\app\master\api\subscriptions\portal\route.ts:11 |
| [`POST`](src\app\master\api\subscriptions\checkout\route.ts#L14) | function | src\app\master\api\subscriptions\checkout\route.ts:14 |
| [`POST`](src\app\master\api\plans\sync\route.ts#L12) | function | src\app\master\api\plans\sync\route.ts:12 |
| [`POST`](src\app\api\resident\scan\preview\route.ts#L15) | function | src\app\api\resident\scan\preview\route.ts:15 |
| [`POST`](src\app\api\resident\auth\logout\route.ts#L4) | function | src\app\api\resident\auth\logout\route.ts:4 |
| [`POST`](src\app\api\resident\auth\login\route.ts#L6) | function | src\app\api\resident\auth\login\route.ts:6 |
| [`POST`](src\app\api\admin\checkout\create\route.ts#L23) | function | src\app\api\admin\checkout\create\route.ts:23 |
| [`POST`](src\app\api\admin\billing\upgrade\route.ts#L19) | function | src\app\api\admin\billing\upgrade\route.ts:19 |
| [`POST`](src\app\api\admin\billing\sync\route.ts#L24) | function | src\app\api\admin\billing\sync\route.ts:24 |
| [`POST`](src\app\api\admin\billing\portal\route.ts#L14) | function | src\app\api\admin\billing\portal\route.ts:14 |
| [`POST`](src\app\admin\api\deliveries\scan-label\route.ts#L45) | function | src\app\admin\api\deliveries\scan-label\route.ts:45 |
| [`POST`](src\app\admin\api\auth\logout\route.ts#L4) | function | src\app\admin\api\auth\logout\route.ts:4 |
| [`POST`](src\app\master\api\condominiums\[id]\subscription\route.ts#L19) | function | src\app\master\api\condominiums\[id]\subscription\route.ts:19 |
| [`POST`](src\app\admin\api\deliveries\[id]\notify\route.ts#L8) | function | src\app\admin\api\deliveries\[id]\notify\route.ts:8 |
| [`PremiumAnimatedLogo`](src\components\ui\PremiumAnimatedLogo.tsx#L13) | function | src\components\ui\PremiumAnimatedLogo.tsx:13 |
| [`PricingCardProps`](src\components\pricing\PricingCard.tsx#L14) | interface | src\components\pricing\PricingCard.tsx:14 |
| [`PricingConfig`](src\config\pricing.ts#L32) | interface | src\config\pricing.ts:32 |
| [`PricingTier`](src\config\pricing.ts#L6) | interface | src\config\pricing.ts:6 |
| [`processImageOptimal`](src\lib\parallel-processor.ts#L177) | function | src\lib\parallel-processor.ts:177 |
| [`processImageParallel`](src\lib\parallel-processor.ts#L58) | function | src\lib\parallel-processor.ts:58 |
| [`ProcessingProgress`](src\types\scan.ts#L15) | interface | src\types\scan.ts:15 |
| [`ProcessingState`](src\types\scan.ts#L6) | type | src\types\scan.ts:6 |
| [`PUT`](src\app\master\api\settings\route.ts#L99) | function | src\app\master\api\settings\route.ts:99 |
| [`PUT`](src\app\master\api\users\[id]\route.ts#L69) | function | src\app\master\api\users\[id]\route.ts:69 |
| [`PUT`](src\app\master\api\plans\[id]\route.ts#L73) | function | src\app\master\api\plans\[id]\route.ts:73 |
| [`PUT`](src\app\master\api\condominiums\[id]\route.ts#L94) | function | src\app\master\api\condominiums\[id]\route.ts:94 |
| [`PUT`](src\app\admin\api\deliveries\[id]\route.ts#L66) | function | src\app\admin\api\deliveries\[id]\route.ts:66 |
| [`PUT`](src\app\admin\api\apartments\[id]\route.ts#L50) | function | src\app\admin\api\apartments\[id]\route.ts:50 |
| [`PUT`](src\app\master\api\condominiums\[id]\subscription\route.ts#L129) | function | src\app\master\api\condominiums\[id]\subscription\route.ts:129 |
| [`QRCodeData`](src\lib\qrcode.ts#L4) | interface | src\lib\qrcode.ts:4 |
| [`QRCodeDisplay`](src\components\admin\QRCodeDisplay.tsx#L15) | function | src\components\admin\QRCodeDisplay.tsx:15 |
| [`QRCodeValidationInput`](src\lib\validators.ts#L152) | type | src\lib\validators.ts:152 |
| [`RateLimiter`](src\lib\rate-limiter.ts#L34) | class | src\lib\rate-limiter.ts:34 |
| [`registerAdmin`](src\app\admin\register\actions.ts#L20) | function | src\app\admin\register\actions.ts:20 |
| [`RegisterInput`](src\lib\validators.ts#L72) | type | src\lib\validators.ts:72 |
| [`RegisterResult`](src\app\admin\register\actions.ts#L9) | type | src\app\admin\register\actions.ts:9 |
| [`resetCache`](src\lib\cache-manager.ts#L246) | function | src\lib\cache-manager.ts:246 |
| [`resetMonthlyCounters`](src\services\usage-tracking-service.ts#L181) | function | src\services\usage-tracking-service.ts:181 |
| [`ResetPasswordInput`](src\lib\validators.ts#L89) | type | src\lib\validators.ts:89 |
| [`ResidentApiContext`](src\lib\auth-api-context.ts#L11) | type | src\lib\auth-api-context.ts:11 |
| [`ResidentContext`](src\lib\auth-context.ts#L13) | type | src\lib\auth-context.ts:13 |
| [`ResidentInput`](src\lib\validators.ts#L103) | type | src\lib\validators.ts:103 |
| [`ResidentJWTPayload`](src\lib\resident-jwt.ts#L14) | interface | src\lib\resident-jwt.ts:14 |
| [`ResidentLayout`](src\app\resident\layout.tsx#L4) | function | src\app\resident\layout.tsx:4 |
| [`ResidentLayoutClient`](src\components\resident\ResidentLayoutClient.tsx#L22) | function | src\components\resident\ResidentLayoutClient.tsx:22 |
| [`ResidentLoading`](src\app\resident\loading.tsx#L5) | function | src\app\resident\loading.tsx:5 |
| [`ResidentRegisterInput`](src\lib\validators.ts#L142) | type | src\lib\validators.ts:142 |
| [`ResidentSearchResponse`](src\types\search.ts#L154) | interface | src\types\search.ts:154 |
| [`ResidentSearchType`](src\types\search.ts#L102) | type | src\types\search.ts:102 |
| [`ResidentSession`](src\app\api\resident\auth\session\route.ts#L6) | type | src\app\api\resident\auth\session\route.ts:6 |
| [`RetryableError`](src\lib\retry-strategy.ts#L25) | interface | src\lib\retry-strategy.ts:25 |
| [`RetryConfig`](src\types\scan.ts#L30) | interface | src\types\scan.ts:30 |
| [`RetryConfig`](src\lib\retry.ts#L6) | interface | src\lib\retry.ts:6 |
| [`RetryConfig`](src\lib\retry-strategy.ts#L8) | interface | src\lib\retry-strategy.ts:8 |
| [`RetryResult`](src\lib\retry-strategy.ts#L16) | interface | src\lib\retry-strategy.ts:16 |
| [`RetryStrategy`](src\lib\retry-strategy.ts#L6) | type | src\lib\retry-strategy.ts:6 |
| [`robots`](src\app\robots.ts#L3) | function | src\app\robots.ts:3 |
| [`RootError`](src\app\error.tsx#L8) | function | src\app\error.tsx:8 |
| [`RootLayout`](src\app\layout.tsx#L82) | function | src\app\layout.tsx:82 |
| [`RootLoading`](src\app\loading.tsx#L5) | function | src\app\loading.tsx:5 |
| [`sanitizeFilename`](src\lib\utils.ts#L165) | function | src\lib\utils.ts:165 |
| [`ScanMetrics`](src\types\scan.ts#L45) | interface | src\types\scan.ts:45 |
| [`SearchFilters`](src\types\search.ts#L105) | interface | src\types\search.ts:105 |
| [`SearchHistoryItem`](src\types\search.ts#L170) | interface | src\types\search.ts:170 |
| [`SearchOptions`](src\types\search.ts#L113) | interface | src\types\search.ts:113 |
| [`SearchResponse`](src\types\search.ts#L167) | type | src\types\search.ts:167 |
| [`SearchResult`](src\types\search.ts#L89) | type | src\types\search.ts:89 |
| [`SearchState`](src\types\search.ts#L177) | interface | src\types\search.ts:177 |
| [`selectOptimalTier`](src\lib\image-optimizer.ts#L95) | function | src\lib\image-optimizer.ts:95 |
| [`sendAccessCodeEmail`](src\lib\email.ts#L150) | function | src\lib\email.ts:150 |
| [`SendAccessCodeParams`](src\lib\email.ts#L34) | interface | src\lib\email.ts:34 |
| [`sendCodeRecoveryEmail`](src\lib\email.ts#L241) | function | src\lib\email.ts:241 |
| [`SendCodeRecoveryParams`](src\lib\email.ts#L43) | interface | src\lib\email.ts:43 |
| [`sendDeliveryNotification`](src\lib\email.ts#L120) | function | src\lib\email.ts:120 |
| [`SendDeliveryNotificationParams`](src\lib\email.ts#L21) | interface | src\lib\email.ts:21 |
| [`sendTrialExpirationEmail`](src\lib\email.ts#L363) | function | src\lib\email.ts:363 |
| [`SendTrialExpirationParams`](src\lib\email.ts#L61) | interface | src\lib\email.ts:61 |
| [`sendWelcomeEmail`](src\lib\email.ts#L333) | function | src\lib\email.ts:333 |
| [`SendWelcomeEmailParams`](src\lib\email.ts#L52) | interface | src\lib\email.ts:52 |
| [`SettingsPage`](src\app\admin\(dashboard)\settings\page.tsx#L4) | function | src\app\admin\(dashboard)\settings\page.tsx:4 |
| [`sitemap`](src\app\sitemap.ts#L3) | function | src\app\sitemap.ts:3 |
| [`Skeleton`](src\components\ui\skeleton.tsx#L5) | function | src\components\ui\skeleton.tsx:5 |
| [`SkeletonCard`](src\components\ui\skeleton.tsx#L18) | function | src\components\ui\skeleton.tsx:18 |
| [`sleep`](src\lib\utils.ts#L158) | function | src\lib\utils.ts:158 |
| [`StatusBadge`](src\components\shared\StatusBadge.tsx#L9) | function | src\components\shared\StatusBadge.tsx:9 |
| [`StripeCheckoutService`](src\services\stripe-checkout-service.ts#L27) | class | src\services\stripe-checkout-service.ts:27 |
| [`StripePlanService`](src\services\stripe-subscription-service.ts#L11) | class | src\services\stripe-subscription-service.ts:11 |
| [`StripeSubscriptionService`](src\services\stripe-subscription-service.ts#L158) | class | src\services\stripe-subscription-service.ts:158 |
| [`StripeWebhookService`](src\services\stripe-subscription-service.ts#L498) | class | src\services\stripe-subscription-service.ts:498 |
| [`SubscriptionCard`](src\components\admin\billing\SubscriptionCard.tsx#L17) | function | src\components\admin\billing\SubscriptionCard.tsx:17 |
| [`SubscriptionNotificationMeta`](src\types\notification.ts#L48) | interface | src\types\notification.ts:48 |
| [`SubscriptionWithPlan`](src\types\billing.ts#L6) | type | src\types\billing.ts:6 |
| [`SupportCard`](src\components\admin\SupportCard.tsx#L5) | function | src\components\admin\SupportCard.tsx:5 |
| [`syncAllUsageCounters`](src\services\usage-tracking-service.ts#L260) | function | src\services\usage-tracking-service.ts:260 |
| [`syncUsageCounters`](src\services\usage-tracking-service.ts#L205) | function | src\services\usage-tracking-service.ts:205 |
| [`SystemAnnouncementMeta`](src\types\notification.ts#L64) | interface | src\types\notification.ts:64 |
| [`TenantPrismaClient`](src\lib\prisma.ts#L143) | type | src\lib\prisma.ts:143 |
| [`TextareaProps`](src\components\ui\textarea.tsx#L5) | interface | src\components\ui\textarea.tsx:5 |
| [`trackAdminCreated`](src\services\usage-tracking-service.ts#L55) | function | src\services\usage-tracking-service.ts:55 |
| [`trackAdminDeleted`](src\services\usage-tracking-service.ts#L75) | function | src\services\usage-tracking-service.ts:75 |
| [`trackApartmentCreated`](src\services\usage-tracking-service.ts#L10) | function | src\services\usage-tracking-service.ts:10 |
| [`trackApartmentDeleted`](src\services\usage-tracking-service.ts#L33) | function | src\services\usage-tracking-service.ts:33 |
| [`trackDeliveryCreated`](src\services\usage-tracking-service.ts#L95) | function | src\services\usage-tracking-service.ts:95 |
| [`truncate`](src\lib\utils.ts#L73) | function | src\lib\utils.ts:73 |
| [`UpgradePage`](src\app\admin\(dashboard)\billing\upgrade\page.tsx#L8) | function | src\app\admin\(dashboard)\billing\upgrade\page.tsx:8 |
| [`UpgradeSectionClient`](src\components\admin\billing\UpgradeSectionClient.tsx#L33) | function | src\components\admin\billing\UpgradeSectionClient.tsx:33 |
| [`UrgencyBanner`](src\components\resident\UrgencyBanner.tsx#L18) | function | src\components\resident\UrgencyBanner.tsx:18 |
| [`useDebounce`](src\hooks\useDebounce.ts#L11) | function | src\hooks\useDebounce.ts:11 |
| [`useDebouncedCallback`](src\hooks\useDebounce.ts#L33) | function | src\hooks\useDebounce.ts:33 |
| [`useDebouncedState`](src\hooks\useDebounce.ts#L74) | function | src\hooks\useDebounce.ts:74 |
| [`useNotifications`](src\hooks\useNotifications.ts#L56) | function | src\hooks\useNotifications.ts:56 |
| [`usePolling`](src\hooks\usePolling.ts#L43) | function | src\hooks\usePolling.ts:43 |
| [`UserSearchResult`](src\types\search.ts#L37) | interface | src\types\search.ts:37 |
| [`useSearch`](src\hooks\useSearch.ts#L68) | function | src\hooks\useSearch.ts:68 |
| [`useSearchHistory`](src\hooks\useSearchHistory.ts#L29) | function | src\hooks\useSearchHistory.ts:29 |
| [`useToast`](src\hooks\use-toast.ts#L21) | function | src\hooks\use-toast.ts:21 |
| [`verifyResidentToken`](src\lib\resident-jwt.ts#L56) | function | src\lib\resident-jwt.ts:56 |
| [`VisionResult`](src\lib\ocr.ts#L8) | interface | src\lib\ocr.ts:8 |
| [`WebhookIdempotencyService`](src\services\webhook-idempotency-service.ts#L22) | class | src\services\webhook-idempotency-service.ts:22 |
| [`WebhookProcessingResult`](src\services\webhook-idempotency-service.ts#L11) | interface | src\services\webhook-idempotency-service.ts:11 |
| [`withCache`](src\lib\cache-manager.ts#L257) | function | src\lib\cache-manager.ts:257 |
| [`withDualRetry`](src\lib\retry-strategy.ts#L250) | function | src\lib\retry-strategy.ts:250 |
| [`withOCRRetry`](src\lib\retry-strategy.ts#L234) | function | src\lib\retry-strategy.ts:234 |
| [`withRetry`](src\lib\retry.ts#L83) | function | src\lib\retry.ts:83 |
| [`withRetry`](src\lib\retry-strategy.ts#L138) | function | src\lib\retry-strategy.ts:138 |
| [`withVisionRetry`](src\lib\retry-strategy.ts#L218) | function | src\lib\retry-strategy.ts:218 |

## Internal System Boundaries

Document seams between domains, bounded contexts, or service ownership. Note data ownership, synchronization strategies, and shared contract enforcement.

## External Service Dependencies

List SaaS platforms, third-party APIs, or infrastructure services the system relies on. Describe authentication methods, rate limits, and failure considerations for each dependency.

## Key Decisions & Trade-offs

Summarize architectural decisions, experiments, or ADR outcomes that shape the current design. Reference supporting documents and explain why selected approaches won over alternatives.

## Diagrams

Link architectural diagrams or add mermaid definitions here.

## Risks & Constraints

Document performance constraints, scaling considerations, or external system assumptions.

## Top Directories Snapshot
- `AGENTS.md/` — approximately 1 files
- `ANALISE_PROJETO.md/` — approximately 1 files
- `build_output.txt/` — approximately 1 files
- `BUNDLE_ANALYSIS.md/` — approximately 1 files
- `check_sub.ts/` — approximately 1 files
- `CLAUDE.md/` — approximately 1 files
- `CONFIGURAR_VERCEL_AGORA.md/` — approximately 1 files
- `CORREÇÕES_REALIZADAS.md/` — approximately 1 files
- `coverage/` — approximately 150 files
- `debug_db.js/` — approximately 1 files
- `debug_log.txt/` — approximately 1 files
- `DEPLOY.md/` — approximately 1 files
- `docs/` — approximately 8 files
- `fix_sub.ts/` — approximately 1 files
- `generate-secrets.ps1/` — approximately 1 files
- `IMPLEMENTATION_SUMMARY.md/` — approximately 1 files
- `jest.config.js/` — approximately 1 files
- `jest.setup.js/` — approximately 1 files
- `next-env.d.ts/` — approximately 1 files
- `next.config.js/` — approximately 1 files
- `nul/` — approximately 1 files
- `package-lock.json/` — approximately 1 files
- `package.json/` — approximately 1 files
- `PERFORMANCE_OPTIMIZATION_REPORT.md/` — approximately 1 files
- `PLAN.md/` — approximately 1 files
- `postcss.config.js/` — approximately 1 files
- `prisma/` — approximately 12 files
- `PRISMA_FIX_PLAN.md/` — approximately 1 files
- `public/` — approximately 7 files
- `README.md/` — approximately 1 files
- `scripts/` — approximately 11 files
- `SECURITY_ROTATION.md/` — approximately 1 files
- `SETUP_SMART_SCAN.md/` — approximately 1 files
- `setup-vercel-env.sh/` — approximately 1 files
- `src/` — approximately 297 files
- `tailwind.config.ts/` — approximately 1 files
- `temp_enum.txt/` — approximately 1 files
- `temp_patch.txt/` — approximately 1 files
- `TESTING_GUIDE.md/` — approximately 1 files
- `trials-without-stripe-report.json/` — approximately 1 files
- `tsconfig.json/` — approximately 1 files
- `tsconfig.tsbuildinfo/` — approximately 1 files
- `VERCEL_DEPLOY_FIX.md/` — approximately 1 files
- `VERCEL_ENV_CONFIG.md/` — approximately 1 files
- `vercel.json/` — approximately 1 files

## Related Resources

- [Project Overview](./project-overview.md)
- Update [agents/README.md](../agents/README.md) when architecture changes.
