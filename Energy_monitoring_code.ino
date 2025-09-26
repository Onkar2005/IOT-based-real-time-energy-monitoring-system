// ENERGY BILL MONITORING SYSTEM

// BLYNK SETUP 
#define BLYNK_TEMPLATE_ID "TMPL3VS35wF65"
#define BLYNK_TEMPLATE_NAME "Energy bill monitoring systemCopy"
#define BLYNK_AUTH_TOKEN "xO6rfFEAj8wMCoyUxbb1X36HGk9nYpfm"

#include <WiFi.h>
#include <BlynkSimpleEsp32.h>
#include <PZEM004Tv30.h>

//WiFi setup
char ssid[] = "S23 Ultra";
char pass[] = "88888888";

// PZEM UART Setup 
// Using Serial2 -> RX = GPIO16, TX = GPIO17
HardwareSerial pzemSerial(2); 
PZEM004Tv30 pzem(pzemSerial, 16, 17); // RX, TX

// Timer Setup 
BlynkTimer timer;

void sendToBlynk() {
  float voltage = pzem.voltage();
  float current = pzem.current();
  float power = pzem.power();
  float energy = pzem.energy();
  float frequency = pzem.frequency();     
  float pf = pzem.pf();                    

  Serial.println("---- PZEM-004T Readings ----");

  if (!isnan(voltage)) {
    Serial.print("Voltage: "); Serial.print(voltage); Serial.println(" V");
    Blynk.virtualWrite(V0, voltage);
  } else {
    Serial.println("Voltage read error");
  }


  if (!isnan(current)) {
    Serial.print("Current: "); Serial.print(current); Serial.println(" A");
    Blynk.virtualWrite(V1, current);
  } else {
    Serial.println("Current read error");
  }


  if (!isnan(power)) {
    Serial.print("Power: "); Serial.print(power); Serial.println(" W");
    Blynk.virtualWrite(V2, power);
  } else {
    Serial.println("Power read error");
  }


  if (!isnan(energy)) {
    Serial.print("Energy: "); Serial.print(energy); Serial.println(" kWh");
    Blynk.virtualWrite(V3, energy);
  } else {
    Serial.println("Energy read error");
  }


  if (!isnan(pf)) {
    Serial.print("Power Factor: "); Serial.println(pf);
    Blynk.virtualWrite(V4, pf);
  } else {
    Serial.println("Power factor read error");
  }


  if (!isnan(frequency)) {
    Serial.print("Frequency: "); Serial.print(frequency); Serial.println(" Hz");
    Blynk.virtualWrite(V5, frequency); 
  } else {
    Serial.println("Frequency read error");
  }


  Serial.println("----------------------------\n");
}

void setup() {
  Serial.begin(115200);
  delay(100);

  // Start PZEM Serial
  pzemSerial.begin(9600, SERIAL_8N1, 16, 17); // RX, TX

  // Connect to WiFi & Blynk
  Blynk.begin(BLYNK_AUTH_TOKEN, ssid, pass);

  // Call sendToBlynk every 2 seconds
  timer.setInterval(2000L, sendToBlynk);
}

void loop() {
  Blynk.run();
  timer.run();
}
