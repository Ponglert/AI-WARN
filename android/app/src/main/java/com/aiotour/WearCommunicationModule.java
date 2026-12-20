package com.aiotour;

import android.os.Bundle;
import android.widget.Toast;
import android.util.Log;
import androidx.annotation.NonNull;
import android.net.Uri;

import com.facebook.react.bridge.LifecycleEventListener;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.modules.core.DeviceEventManagerModule;

import com.google.android.gms.tasks.Task;
import com.google.android.gms.tasks.Tasks;
import com.google.android.gms.wearable.CapabilityClient;
import com.google.android.gms.wearable.CapabilityInfo;
import com.google.android.gms.wearable.DataClient;
import com.google.android.gms.wearable.DataEventBuffer;
import com.google.android.gms.wearable.MessageClient;
import com.google.android.gms.wearable.MessageEvent;
import com.google.android.gms.wearable.Node;
import com.google.android.gms.wearable.Wearable;


import java.nio.charset.StandardCharsets;
import java.util.List;

public class WearCommunicationModule extends ReactContextBaseJavaModule
  implements MessageClient.OnMessageReceivedListener,
  DataClient.OnDataChangedListener,
  CapabilityClient.OnCapabilityChangedListener,
  LifecycleEventListener {

  private final String MESSAGE_ITEM_RECEIVED_PATH = "/pmessage";
  private final String TAG_MESSAGE_SENDED = "send1";
  private Boolean mobileDeviceConnected = false;
  DeviceEventManagerModule.RCTDeviceEventEmitter mEmitter = null;

  public WearCommunicationModule(ReactApplicationContext reactContext) {
    super(reactContext);
    reactContext.addLifecycleEventListener(this);

    try {
      Wearable.getDataClient(getReactApplicationContext()).addListener(this);
      Wearable.getMessageClient(getReactApplicationContext()).addListener(this);
      Wearable.getCapabilityClient(getReactApplicationContext())
              .addListener(this, Uri.parse("wear://"), CapabilityClient.FILTER_REACHABLE);
    } catch (Exception e) {
        e.printStackTrace();
    }

    Log.d(TAG_MESSAGE_SENDED, "Started");
    
  }


  @Override
    public void onMessageReceived(MessageEvent messageEvent) {
        if (messageEvent.getPath().equals(MESSAGE_ITEM_RECEIVED_PATH)) {
            String s = new String(messageEvent.getData(), StandardCharsets.UTF_8);
            sendEvent( "APP_REC_WEARABLE", s);
            Log.d(TAG_MESSAGE_SENDED, s);
        }
    }

    @Override
    public void onCapabilityChanged(@NonNull CapabilityInfo capabilityInfo) {

    }

    @Override
    public void onDataChanged(@NonNull DataEventBuffer dataEventBuffer) {

    }

  
  @Override
  public void onHostResume() {
  }

  /** Increase the wear counter on every node that is connected to this device. */
  @ReactMethod
  public void sendMessageWear(String message) {
    new SendToDataLayerThread(MESSAGE_ITEM_RECEIVED_PATH, message).start();
    Log.e(TAG_MESSAGE_SENDED, "Connecting watch");
    try {
      Thread.sleep(2000);
      if(mobileDeviceConnected){
        Log.e(TAG_MESSAGE_SENDED, "Connecting watch");
      }else{
        Log.e(TAG_MESSAGE_SENDED, "Connecting watch fail");
      }
    }catch (Exception e) {
      e.printStackTrace();
    }

  }


  private void sendEvent(String eventName, String message) {
    WritableMap params = Arguments.createMap();
    params.putString("message",message);
    if(mEmitter == null){
      mEmitter = getReactApplicationContext().getJSModule((DeviceEventManagerModule.RCTDeviceEventEmitter.class));
    }
    if (mEmitter != null){
      mEmitter.emit(eventName,params);
    }
  }

  class SendToDataLayerThread extends Thread {
    String path;
    String message;

    // Constructor to send a message to the data layer
    SendToDataLayerThread(String p, String msg) {
        path = p;
        message = msg;
    }

    public void run() {
      Task<List<Node>> wearableList = Wearable.getNodeClient(getReactApplicationContext()).getConnectedNodes();
      try {
          mobileDeviceConnected = false;
          List<Node> nodes = Tasks.await(wearableList);
          Log.e(TAG_MESSAGE_SENDED, "Task fetched nodes");
          for (Node node : nodes) {
              String nodeId = node.getId();
              byte[] payload = message.getBytes();
              Task<Integer> sendMessageTask = Wearable.getMessageClient(getReactApplicationContext()).sendMessage(nodeId, MESSAGE_ITEM_RECEIVED_PATH, payload);
              Log.e(TAG_MESSAGE_SENDED, "inside loop " + nodeId + " - " + node.getDisplayName());
              try {
                  Integer result = Tasks.await(sendMessageTask);
                  Log.d(TAG_MESSAGE_SENDED, "send message result : " + result.toString());
                  Thread.sleep(1000);
                  mobileDeviceConnected = true;
              } catch (Exception e) {
                  Log.d(TAG_MESSAGE_SENDED, "send message exception");
                  e.printStackTrace();
              }
          }
      } catch (Exception e) {
          Log.d(TAG_MESSAGE_SENDED, "Task failed: " + e);
          e.printStackTrace();
      }
    }
  }

  @Override
  public void onHostPause() {

  }

  @Override
  public void onHostDestroy() {
    try {
      Wearable.getDataClient(getReactApplicationContext()).removeListener(this);
      Wearable.getMessageClient(getReactApplicationContext()).removeListener(this);
      Wearable.getCapabilityClient(getReactApplicationContext()).removeListener(this);
    } catch (Exception e) {
        e.printStackTrace();
    }
    Log.d(TAG_MESSAGE_SENDED, "Ended");
  }

  @Override
  public String getName() {
    return "AndroidWearCommunication";
  }
}