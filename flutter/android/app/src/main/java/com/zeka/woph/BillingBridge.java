package com.zeka.woph;

import android.app.Activity;
import com.android.billingclient.api.*;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.Collections;
import java.util.List;
import java.util.HashSet;
import java.util.Set;
import java.util.function.Consumer;

/** Google supplies eligible offers and prices. The backend grants account access. */
public final class BillingBridge implements PurchasesUpdatedListener {
    private static final String PRODUCT = "woph_family";
    private final Activity activity;
    private final Consumer<JSONObject> callback;
    private final BillingClient client;
    private final Set<String> acknowledged = new HashSet<>();

    public BillingBridge(Activity activity, Consumer<JSONObject> callback) {
        this.activity = activity;
        this.callback = callback;
        client = BillingClient.newBuilder(activity)
                .setListener(this)
                .enableAutoServiceReconnection()
                .enablePendingPurchases(PendingPurchasesParams.newBuilder()
                        .enableOneTimeProducts().build())
                .build();
        client.startConnection(new BillingClientStateListener() {
            public void onBillingSetupFinished(BillingResult result) {
                // Requests receive their own result. Do not cache readiness: it
                // becomes stale when Play reconnects after a service disconnect.
            }
            public void onBillingServiceDisconnected() { }
        });
    }

    private void status(String type, String code) {
        try {
            JSONObject event = new JSONObject();
            event.put("type", type);
            event.put("code", code);
            callback.accept(event);
        } catch (Exception ignored) { }
    }

    private boolean approvedPlan(String plan) {
        return "monthly".equals(plan) || "six-months".equals(plan) || "annual".equals(plan);
    }

    private void query(String product, Consumer<ProductDetails> action) {
        if (!PRODUCT.equals(product)) { status("error", "product-unavailable"); return; }
        // Calling the API lets BillingClient 8 reconnect automatically. An early
        // readiness guard would prevent that recovery and make Retry ineffective.
        QueryProductDetailsParams.Product item = QueryProductDetailsParams.Product.newBuilder()
                .setProductId(product).setProductType(BillingClient.ProductType.SUBS).build();
        client.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder()
                .setProductList(Collections.singletonList(item)).build(), (result, response) -> {
            if (result.getResponseCode() != BillingClient.BillingResponseCode.OK
                    || response.getProductDetailsList().isEmpty()) {
                status("error", "offers-unavailable");
                return;
            }
            action.accept(response.getProductDetailsList().get(0));
        });
    }

    public void catalog(String product) {
        query(product, detail -> {
            try {
                JSONArray offers = new JSONArray();
                List<ProductDetails.SubscriptionOfferDetails> available = detail.getSubscriptionOfferDetails();
                if (available != null) for (ProductDetails.SubscriptionOfferDetails offer : available) {
                    if (!approvedPlan(offer.getBasePlanId())) continue;
                    JSONObject row = new JSONObject();
                    row.put("basePlanId", offer.getBasePlanId());
                    row.put("offerToken", offer.getOfferToken());
                    JSONArray phases = new JSONArray();
                    for (ProductDetails.PricingPhase phase : offer.getPricingPhases().getPricingPhaseList()) {
                        JSONObject price = new JSONObject();
                        price.put("formattedPrice", phase.getFormattedPrice());
                        price.put("priceMicros", phase.getPriceAmountMicros());
                        price.put("billingPeriod", phase.getBillingPeriod());
                        price.put("billingCycleCount", phase.getBillingCycleCount());
                        price.put("recurrenceMode", phase.getRecurrenceMode());
                        phases.put(price);
                    }
                    row.put("phases", phases);
                    offers.put(row);
                }
                JSONObject event = new JSONObject();
                event.put("type", "catalog");
                event.put("productId", PRODUCT);
                event.put("offers", offers);
                callback.accept(event);
            } catch (Exception ignored) { status("error", "offers-unavailable"); }
        });
    }

    public void purchasePlan(String product, String basePlan, String offerToken, String accountHash) {
        if (!approvedPlan(basePlan) || offerToken == null || offerToken.isEmpty()
                || accountHash == null || !accountHash.matches("[a-f0-9]{64}")) {
            status("error", "choose-offer");
            return;
        }
        query(product, detail -> {
            List<ProductDetails.SubscriptionOfferDetails> offers = detail.getSubscriptionOfferDetails();
            if (offers != null) for (ProductDetails.SubscriptionOfferDetails offer : offers) {
                if (basePlan.equals(offer.getBasePlanId()) && offerToken.equals(offer.getOfferToken())) {
                    launch(detail, offerToken, accountHash);
                    return;
                }
            }
            status("error", "offer-changed");
        });
    }

    /** Older web callers may buy only an unambiguous single offer. */
    public void purchase(String product, String accountHash) {
        query(product, detail -> {
            List<ProductDetails.SubscriptionOfferDetails> offers = detail.getSubscriptionOfferDetails();
            if (offers == null || offers.size() != 1) {
                status("error", "choose-offer");
                return;
            }
            ProductDetails.SubscriptionOfferDetails offer = offers.get(0);
            if (!approvedPlan(offer.getBasePlanId())) {
                status("error", "choose-offer");
                return;
            }
            purchasePlan(product, offer.getBasePlanId(), offer.getOfferToken(), accountHash);
        });
    }

    private void launch(ProductDetails detail, String token, String accountHash) {
        BillingFlowParams.ProductDetailsParams item = BillingFlowParams.ProductDetailsParams.newBuilder()
                .setProductDetails(detail).setOfferToken(token).build();
        BillingFlowParams params = BillingFlowParams.newBuilder()
                .setProductDetailsParamsList(Collections.singletonList(item))
                .setObfuscatedAccountId(accountHash).build();
        activity.runOnUiThread(() -> {
            BillingResult result = client.launchBillingFlow(activity, params);
            if (result.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                status("error", "purchase-unavailable");
            }
        });
    }

    public void restore() {
        // Let automatic reconnection run before reporting a restore failure.
        client.queryPurchasesAsync(QueryPurchasesParams.newBuilder()
                .setProductType(BillingClient.ProductType.SUBS).build(), (result, purchases) -> {
            if (result.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                status("error", "restore-unavailable");
            } else if (purchases == null || purchases.isEmpty()) {
                status("restore-empty", "restore-empty");
            } else {
                onPurchasesUpdated(result, purchases);
            }
        });
    }

    @Override public void onPurchasesUpdated(BillingResult result, List<Purchase> purchases) {
        if (result.getResponseCode() == BillingClient.BillingResponseCode.USER_CANCELED) {
            status("canceled", "purchase-canceled");
            return;
        }
        if (result.getResponseCode() != BillingClient.BillingResponseCode.OK) {
            status("error", "purchase-unavailable");
            return;
        }
        if (purchases == null || purchases.isEmpty()) { status("restore-empty", "restore-empty"); return; }
        boolean matchedProduct = false;
        for (Purchase purchase : purchases) {
            if (!purchase.getProducts().contains(PRODUCT)) continue;
            if (purchase.isAcknowledged()) acknowledged.add(purchase.getPurchaseToken());
            matchedProduct = true;
            if (purchase.getPurchaseState() != Purchase.PurchaseState.PURCHASED) {
                status("pending", "purchase-pending");
                continue;
            }
            try {
                JSONObject event = new JSONObject();
                event.put("type", "purchase");
                event.put("purchaseToken", purchase.getPurchaseToken());
                callback.accept(event);
            } catch (Exception ignored) { }
        }
        if (!matchedProduct) status("restore-empty", "restore-empty");
    }

    // Called only after the authenticated backend verifies entitlement.
    public void acknowledge(String token) {
        if (acknowledged.contains(token)) return;
        client.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder()
                .setPurchaseToken(token).build(), result -> {
            if (result.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                acknowledged.add(token);
            } else {
                status("error", "acknowledgement-unavailable");
            }
        });
    }

    public void close() { client.endConnection(); }
}
