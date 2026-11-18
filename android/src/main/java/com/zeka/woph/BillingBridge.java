package com.zeka.woph;
import android.app.Activity;
import com.android.billingclient.api.*;
import org.json.JSONObject;
import java.util.Collections;
import java.util.function.Consumer;

/** Real BillingClient adapter. Development entitlement simulation lives on the server. */
public final class BillingBridge implements PurchasesUpdatedListener {
    private final Activity activity;private final Consumer<JSONObject> callback;private final BillingClient client;private boolean ready=false;
    public BillingBridge(Activity a,Consumer<JSONObject> c){activity=a;callback=c;client=BillingClient.newBuilder(a).setListener(this).enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build()).build();client.startConnection(new BillingClientStateListener(){public void onBillingSetupFinished(BillingResult r){ready=r.getResponseCode()==BillingClient.BillingResponseCode.OK;}public void onBillingServiceDisconnected(){ready=false;}});}
    private void error(String message){try{JSONObject o=new JSONObject();o.put("error",message);callback.accept(o);}catch(Exception ignored){}}
    public void purchase(String product,String accountHash){
        if(!ready){error("Google Play Billing is unavailable. No payment was made.");return;}
        if(product==null||product.isEmpty()){error("Subscription product is not configured.");return;}
        QueryProductDetailsParams.Product p=QueryProductDetailsParams.Product.newBuilder().setProductId(product).setProductType(BillingClient.ProductType.SUBS).build();
        client.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(Collections.singletonList(p)).build(),(result,details)->{
            if(result.getResponseCode()!=BillingClient.BillingResponseCode.OK||details.getProductDetailsList().isEmpty()){error("Subscription details are unavailable.");return;}
            ProductDetails detail=details.getProductDetailsList().get(0);
            if(detail.getSubscriptionOfferDetails()==null||detail.getSubscriptionOfferDetails().isEmpty()){error("No eligible subscription offer.");return;}
            BillingFlowParams.ProductDetailsParams item=BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(detail).setOfferToken(detail.getSubscriptionOfferDetails().get(0).getOfferToken()).build();
            BillingFlowParams params=BillingFlowParams.newBuilder().setProductDetailsParamsList(Collections.singletonList(item)).setObfuscatedAccountId(accountHash).build();
            activity.runOnUiThread(()->client.launchBillingFlow(activity,params));
        });
    }
    public void restore(){if(!ready){error("Google Play Billing is unavailable.");return;}client.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.SUBS).build(),(r,purchases)->{if(r.getResponseCode()!=BillingClient.BillingResponseCode.OK){error("Restore failed. Try again later.");return;}if(purchases.isEmpty()){error("No subscriptions found for this Google Play account.");return;}onPurchasesUpdated(r,purchases);});}
    @Override public void onPurchasesUpdated(BillingResult result,java.util.List<Purchase> purchases){
        if(result.getResponseCode()==BillingClient.BillingResponseCode.USER_CANCELED){error("Purchase canceled. No access was changed.");return;}
        if(result.getResponseCode()!=BillingClient.BillingResponseCode.OK){error("Purchase failed. No access was changed.");return;}
        if(purchases!=null)for(Purchase purchase:purchases){if(purchase.getPurchaseState()!=Purchase.PurchaseState.PURCHASED){error("Purchase pending. Access has not been granted.");continue;}try{JSONObject data=new JSONObject();data.put("purchaseToken",purchase.getPurchaseToken());callback.accept(data);}catch(Exception ignored){}}
    }
    // Called only after the authenticated backend verifies entitlement.
    public void acknowledge(String token){client.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(token).build(),r->{});}
    public void close(){client.endConnection();}
}
