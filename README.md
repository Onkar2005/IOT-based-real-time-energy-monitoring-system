# ⚡ IoT-Based Real-Time Energy Bill Monitoring System

An **IoT-based smart energy monitoring system** that allows users to track real-time electricity usage and cost
through a **custom website interface**, integrated with **Blynk API**, using **ESP32** and the **PZEM-004T** energy sensor.

## 📌 Features

- Real-time monitoring of voltage, current, power, energy, and cost.
- Data visualization through a custom-built website.
- Integration with Blynk API for real-time updates and control.
- Wi-Fi-based communication using ESP32.
- Budget alert notifications (via web or Blynk).
- Clean and responsive UI for end-users.
- Open-source and customizable for different tariff rates or billing models.

---

## 🔧 Hardware Components

| Component          | Description                                     |
|--------------------|-------------------------------------------------|
| ESP32              | Wi-Fi-enabled microcontroller                   |
| PZEM-004T V3       | Energy monitoring sensor                        |
| AC Load            | Any appliance or device to monitor              |
| Power Supply       | 5V regulated power supply for ESP32             |

---

## 💻 Software & Tools Used

- **Arduino IDE** (for ESP32 programming)
- **Blynk API / Blynk Cloud**
- **Custom Website** (HTML, CSS, JS, possibly with Node.js or Flask backend)
- **ESP32 Libraries**: 
  - `PZEM004Tv30.h`
  - `WiFi.h`
  - `HTTPClient.h` / `BlynkSimpleEsp32.h` (based on integration)

---

## 🔗 System Architecture

[ AC Load ]
    ↓
[PZEM-004T Sensor]
    ↓
[ESP32] ←→ [WiFi Router] ←→ [Custom Website + Blynk API]



🚀 Getting Started
1. Clone the Repository

git clone https://github.com/Onkar2005/IOT-based-real-time-energy-monitoring-system.git
cd IOT-based-real-time-energy-monitoring-system




2. Arduino IDE Setup

Install ESP32 Board Support via Board Manager.

Install required libraries:

PZEM004Tv30

Blynk

WiFi

Upload the esp32_energy_monitor.ino sketch to your ESP32.




3. Configure Blynk

Create a new project in the Blynk app.

Add required widgets (value displays, notifications, etc.).

Copy your Auth Token into the code.

Connect to Wi-Fi.




4. Website Setup

Host the custom website using GitHub Pages, Netlify, Vercel, or a local server.

Ensure the backend (if used) can receive data via API from the ESP32 or pull from Blynk.

Modify config.js or .env with API keys, IP address, or endpoints.




🧠 How It Works

Sensing: PZEM-004T sensor reads electrical parameters.

Processing: ESP32 processes the sensor data.

Transmission: Data is sent via Wi-Fi to the custom web dashboard and Blynk cloud.

Visualization: Website and Blynk app display real-time data.




📈 Sample Data Displayed

| Parameter | Value Example |
| --------- | ------------- |
| Voltage   | 230V          |
| Current   | 1.5A          |
| Power     | 345W          |
| Energy    | 1.25 kWh      |




⚙️ Configuration

You can configure the following parameters inside the code or environment files:

#define BLYNK_AUTH_TOKEN "your_token_here"

const char* ssid = "your_wifi_ssid";
const char* password = "your_wifi_password";



📫 Contact

If you have any questions or suggestions, feel free to reach out:

GitHub: @Onkar2005

Email: onkargahre2005@gmail.com





