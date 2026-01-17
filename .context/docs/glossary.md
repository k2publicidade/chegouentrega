---
status: unfilled
generated: 2026-01-17
---

# Glossary & Domain Concepts

List project-specific terminology, acronyms, domain entities, and user personas.

## Type Definitions
- **AddressData** (interface) — [`AddressData`](src\lib\address.ts#L20)
- **AdminApiContext** (type) — [`AdminApiContext`](src\lib\auth-api-context.ts#L5)
- **AdminContext** (type) — [`AdminContext`](src\lib\auth-context.ts#L5)
- **AdminNotificationMeta** (interface) — [`AdminNotificationMeta`](src\types\notification.ts#L42)
- **AdminRegisterInput** (type) — [`AdminRegisterInput`](src\lib\validators.ts#L129)
- **AdminSearchResponse** (interface) — [`AdminSearchResponse`](src\types\search.ts#L139)
- **AdminSearchResult** (interface) — [`AdminSearchResult`](src\types\search.ts#L80)
- **AdminSearchType** (type) — [`AdminSearchType`](src\types\search.ts#L101)
- **ApartmentInput** (type) — [`ApartmentInput`](src\lib\validators.ts#L49)
- **ApartmentNotificationMeta** (interface) — [`ApartmentNotificationMeta`](src\types\notification.ts#L36)
- **ApartmentSearchResult** (interface) — [`ApartmentSearchResult`](src\types\search.ts#L69)
- **AssistantMessage** (type) — [`AssistantMessage`](src\config\assistant-knowledge.ts#L473)
- **AuditSearchResult** (interface) — [`AuditSearchResult`](src\types\search.ts#L46)
- **BadgeProps** (interface) — [`BadgeProps`](src\components\ui\badge.tsx#L29)
- **BillingPeriod** (type) — [`BillingPeriod`](src\services\stripe-checkout-service.ts#L6)
- **BillingPeriod** (type) — [`BillingPeriod`](src\components\pricing\BillingPeriodToggle.tsx#L6)
- **BulkCreateNotificationsInput** (interface) — [`BulkCreateNotificationsInput`](src\types\notification.ts#L91)
- **ButtonProps** (interface) — [`ButtonProps`](src\components\ui\button.tsx#L35)
- **CacheEntry** (interface) — [`CacheEntry`](src\lib\cache-manager.ts#L8)
- **CacheStats** (interface) — [`CacheStats`](src\lib\cache-manager.ts#L16)
- **CheckoutMode** (type) — [`CheckoutMode`](src\services\stripe-checkout-service.ts#L7)
- **CompressionMetrics** (interface) — [`CompressionMetrics`](src\lib\image-optimizer.ts#L18)
- **CompressionTier** (interface) — [`CompressionTier`](src\types\scan.ts#L24)
- **CompressionTier** (interface) — [`CompressionTier`](src\lib\image-optimizer.ts#L6)
- **CondominiumInput** (type) — [`CondominiumInput`](src\lib\validators.ts#L116)
- **CondominiumSearchResult** (interface) — [`CondominiumSearchResult`](src\types\search.ts#L7)
- **CreateNotificationInput** (interface) — [`CreateNotificationInput`](src\types\notification.ts#L79)
- **DeliveryConfirmationInput** (type) — [`DeliveryConfirmationInput`](src\lib\validators.ts#L164)
- **DeliveryInput** (type) — [`DeliveryInput`](src\lib\validators.ts#L19)
- **DeliveryNotificationMeta** (interface) — [`DeliveryNotificationMeta`](src\types\notification.ts#L29)
- **DeliverySearchResult** (interface) — [`DeliverySearchResult`](src\types\search.ts#L57)
- **DualProcessingResult** (interface) — [`DualProcessingResult`](src\lib\parallel-processor.ts#L16)
- **FAQItem** (interface) — [`FAQItem`](src\config\pricing.ts#L18)
- **ForgotPasswordInput** (type) — [`ForgotPasswordInput`](src\lib\validators.ts#L78)
- **FormFieldProps** (interface) — [`FormFieldProps`](src\components\shared\FormField.tsx#L5)
- **FoundersConfig** (interface) — [`FoundersConfig`](src\config\pricing.ts#L23)
- **InputProps** (interface) — [`InputProps`](src\components\ui\input.tsx#L4)
- **InvoiceListItem** (type) — [`InvoiceListItem`](src\types\billing.ts#L13)
- **InvoiceNotificationMeta** (interface) — [`InvoiceNotificationMeta`](src\types\notification.ts#L56)
- **InvoiceSearchResult** (interface) — [`InvoiceSearchResult`](src\types\search.ts#L26)
- **LimitCheckResult** (interface) — [`LimitCheckResult`](src\config\plans.ts#L82)
- **LimitedResource** (type) — [`LimitedResource`](src\config\plans.ts#L65)
- **LoginInput** (type) — [`LoginInput`](src\lib\validators.ts#L60)
- **LoginState** (type) — [`LoginState`](src\app\admin\login\actions.ts#L9)
- **MarkAsReadResponse** (interface) — [`MarkAsReadResponse`](src\types\notification.ts#L145)
- **MasterApiContext** (type) — [`MasterApiContext`](src\lib\master-auth.ts#L5)
- **MasterSearchResponse** (interface) — [`MasterSearchResponse`](src\types\search.ts#L122)
- **MasterSearchType** (type) — [`MasterSearchType`](src\types\search.ts#L100)
- **Notification** (type) — [`Notification`](src\types\notification.ts#L21)
- **NotificationCounts** (interface) — [`NotificationCounts`](src\types\notification.ts#L124)
- **NotificationEvent** (interface) — [`NotificationEvent`](src\types\notification.ts#L152)
- **NotificationFilters** (interface) — [`NotificationFilters`](src\types\notification.ts#L96)
- **NotificationMetadata** (type) — [`NotificationMetadata`](src\types\notification.ts#L70)
- **NotificationPreferences** (interface) — [`NotificationPreferences`](src\types\notification.ts#L159)
- **NotificationResponse** (interface) — [`NotificationResponse`](src\types\notification.ts#L133)
- **NotificationsListResponse** (interface) — [`NotificationsListResponse`](src\types\notification.ts#L139)
- **NotificationWithMeta** (interface) — [`NotificationWithMeta`](src\types\notification.ts#L24)
- **OCRResult** (interface) — [`OCRResult`](src\lib\ocr.ts#L3)
- **PaginatedNotifications** (interface) — [`PaginatedNotifications`](src\types\notification.ts#L114)
- **PaginationOptions** (interface) — [`PaginationOptions`](src\types\notification.ts#L107)
- **ParallelResult** (interface) — [`ParallelResult`](src\types\scan.ts#L38)
- **ParallelResult** (interface) — [`ParallelResult`](src\lib\parallel-processor.ts#L8)
- **Plan** (interface) — [`Plan`](src\components\pricing\PricingTable.tsx#L11)
- **PlanData** (type) — [`PlanData`](src\app\admin\(dashboard)\billing\upgrade\page.tsx#L37)
- **PlanLimits** (interface) — [`PlanLimits`](src\config\plans.ts#L33)
- **PlanSearchResult** (interface) — [`PlanSearchResult`](src\types\search.ts#L16)
- **PlanType** (type) — [`PlanType`](src\config\plans.ts#L21)
- **PricingCardProps** (interface) — [`PricingCardProps`](src\components\pricing\PricingCard.tsx#L14)
- **PricingConfig** (interface) — [`PricingConfig`](src\config\pricing.ts#L32)
- **PricingTier** (interface) — [`PricingTier`](src\config\pricing.ts#L6)
- **ProcessingProgress** (interface) — [`ProcessingProgress`](src\types\scan.ts#L15)
- **ProcessingState** (type) — [`ProcessingState`](src\types\scan.ts#L6)
- **QRCodeData** (interface) — [`QRCodeData`](src\lib\qrcode.ts#L4)
- **QRCodeValidationInput** (type) — [`QRCodeValidationInput`](src\lib\validators.ts#L152)
- **RegisterInput** (type) — [`RegisterInput`](src\lib\validators.ts#L72)
- **RegisterResult** (type) — [`RegisterResult`](src\app\admin\register\actions.ts#L9)
- **ResetPasswordInput** (type) — [`ResetPasswordInput`](src\lib\validators.ts#L89)
- **ResidentApiContext** (type) — [`ResidentApiContext`](src\lib\auth-api-context.ts#L11)
- **ResidentContext** (type) — [`ResidentContext`](src\lib\auth-context.ts#L13)
- **ResidentInput** (type) — [`ResidentInput`](src\lib\validators.ts#L103)
- **ResidentJWTPayload** (interface) — [`ResidentJWTPayload`](src\lib\resident-jwt.ts#L14)
- **ResidentRegisterInput** (type) — [`ResidentRegisterInput`](src\lib\validators.ts#L142)
- **ResidentSearchResponse** (interface) — [`ResidentSearchResponse`](src\types\search.ts#L154)
- **ResidentSearchType** (type) — [`ResidentSearchType`](src\types\search.ts#L102)
- **ResidentSession** (type) — [`ResidentSession`](src\app\api\resident\auth\session\route.ts#L6)
- **RetryableError** (interface) — [`RetryableError`](src\lib\retry-strategy.ts#L25)
- **RetryConfig** (interface) — [`RetryConfig`](src\types\scan.ts#L30)
- **RetryConfig** (interface) — [`RetryConfig`](src\lib\retry.ts#L6)
- **RetryConfig** (interface) — [`RetryConfig`](src\lib\retry-strategy.ts#L8)
- **RetryResult** (interface) — [`RetryResult`](src\lib\retry-strategy.ts#L16)
- **RetryStrategy** (type) — [`RetryStrategy`](src\lib\retry-strategy.ts#L6)
- **ScanMetrics** (interface) — [`ScanMetrics`](src\types\scan.ts#L45)
- **SearchFilters** (interface) — [`SearchFilters`](src\types\search.ts#L105)
- **SearchHistoryItem** (interface) — [`SearchHistoryItem`](src\types\search.ts#L170)
- **SearchOptions** (interface) — [`SearchOptions`](src\types\search.ts#L113)
- **SearchResponse** (type) — [`SearchResponse`](src\types\search.ts#L167)
- **SearchResult** (type) — [`SearchResult`](src\types\search.ts#L89)
- **SearchState** (interface) — [`SearchState`](src\types\search.ts#L177)
- **SendAccessCodeParams** (interface) — [`SendAccessCodeParams`](src\lib\email.ts#L34)
- **SendCodeRecoveryParams** (interface) — [`SendCodeRecoveryParams`](src\lib\email.ts#L43)
- **SendDeliveryNotificationParams** (interface) — [`SendDeliveryNotificationParams`](src\lib\email.ts#L21)
- **SendTrialExpirationParams** (interface) — [`SendTrialExpirationParams`](src\lib\email.ts#L61)
- **SendWelcomeEmailParams** (interface) — [`SendWelcomeEmailParams`](src\lib\email.ts#L52)
- **SubscriptionNotificationMeta** (interface) — [`SubscriptionNotificationMeta`](src\types\notification.ts#L48)
- **SubscriptionWithPlan** (type) — [`SubscriptionWithPlan`](src\types\billing.ts#L6)
- **SystemAnnouncementMeta** (interface) — [`SystemAnnouncementMeta`](src\types\notification.ts#L64)
- **TenantPrismaClient** (type) — [`TenantPrismaClient`](src\lib\prisma.ts#L143)
- **TextareaProps** (interface) — [`TextareaProps`](src\components\ui\textarea.tsx#L5)
- **UserSearchResult** (interface) — [`UserSearchResult`](src\types\search.ts#L37)
- **VisionResult** (interface) — [`VisionResult`](src\lib\ocr.ts#L8)
- **WebhookProcessingResult** (interface) — [`WebhookProcessingResult`](src\services\webhook-idempotency-service.ts#L11)

## Enumerations
- **LimitStatus** — [`LimitStatus`](src\config\plans.ts#L76)

## Core Terms

Define key terms, their relevance, and where they surface in the codebase.

## Acronyms & Abbreviations

Expand abbreviations and note associated services or APIs.

## Personas / Actors

Describe user goals, key workflows, and pain points addressed by the system.

## Domain Rules & Invariants

Capture business rules, validation constraints, or compliance requirements. Note any region, localization, or regulatory nuances.
