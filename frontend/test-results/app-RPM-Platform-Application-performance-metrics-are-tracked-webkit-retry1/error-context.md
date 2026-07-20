# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: app.spec.ts >> RPM Platform Application >> performance metrics are tracked
- Location: tests\e2e\app.spec.ts:79:3

# Error details

```
Error: expect(received).toBeDefined()

Received: undefined
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e3]:
    - link "Skip to main content" [ref=e4]:
      - /url: "#main"
    - status [ref=e5]: Page content updated
    - img
    - generic [ref=e6]:
      - generic [ref=e7]:
        - generic [ref=e8]: ★
        - text: "Rated #1 AI Patient Monitoring Platform 2025 by HealthTech India"
      - generic [ref=e9]: "Mon–Sat: 8AM–8PM IST · Emergency: 24/7"
    - navigation "Main navigation" [ref=e10]:
      - generic [ref=e11] [cursor=pointer]:
        - img [ref=e15]
        - generic [ref=e17]: MediPulse
      - generic [ref=e18]:
        - button "Specialties" [ref=e19] [cursor=pointer]
        - button "For Patients" [ref=e20] [cursor=pointer]
        - button "For Providers" [ref=e21] [cursor=pointer]
        - button "About Us" [ref=e22] [cursor=pointer]
      - generic [ref=e23]:
        - 'link "Emergency: +91 98765 43210" [ref=e24]':
          - /url: tel:+919876543210
          - img [ref=e25]
          - text: "Emergency: +91 98765 43210"
        - button "Sign in" [ref=e27] [cursor=pointer]
        - button "Book Appointment" [ref=e28] [cursor=pointer]:
          - img [ref=e29]
          - text: Book Appointment
    - generic [ref=e31]:
      - generic [ref=e32]:
        - generic [ref=e33]:
          - generic [ref=e36]: Medical League Elite
          - generic [ref=e37]: ·
          - generic [ref=e38]: AI-Powered
          - generic [ref=e39]: ·
          - generic [ref=e40]: Live Monitoring
        - heading "Healthcare monitoring built for the future" [level=1] [ref=e42]:
          - text: Healthcare
          - text: monitoring
          - generic [ref=e43]:
            - text: built for the
            - text: future
        - paragraph [ref=e44]:
          - text: Track
          - generic [ref=e45]: real-tim|
          - text: with AI-powered alerts that predict deterioration 6 hours earlier than traditional systems.
        - generic [ref=e46]:
          - generic [ref=e47]:
            - generic [ref=e48]:
              - generic [ref=e49]: Specialty
              - generic [ref=e50]:
                - img [ref=e51]
                - combobox [ref=e55] [cursor=pointer]:
                  - option "Cardiology" [selected]
                  - option "Neurology"
                  - option "Ophthalmology"
                  - option "General"
                  - option "Pulmonology"
                  - option "Oncology"
            - generic [ref=e56]:
              - generic [ref=e57]: Date
              - generic [ref=e58]:
                - img
                - textbox [ref=e59] [cursor=pointer]
            - generic [ref=e60]:
              - generic [ref=e61]: Time
              - generic [ref=e62]:
                - img [ref=e63]
                - combobox [ref=e66] [cursor=pointer]:
                  - option "Morning" [selected]
                  - option "Afternoon"
                  - option "Evening"
          - button "Book Appointment →" [ref=e67] [cursor=pointer]
          - paragraph [ref=e68]: "Or call: +91 98765 43210"
        - generic [ref=e69]:
          - generic [ref=e71]:
            - paragraph [ref=e72]: 10K+
            - paragraph [ref=e73]: 10K+ Patients
          - generic [ref=e76]:
            - paragraph [ref=e77]: 99.9%
            - paragraph [ref=e78]: 99.9% Uptime
          - generic [ref=e81]:
            - paragraph [ref=e82]: 87%
            - paragraph [ref=e83]: 87% AI Detection
        - generic [ref=e84]:
          - generic [ref=e85]:
            - img [ref=e86]
            - text: HIPAA Compliant
          - generic [ref=e88]:
            - img [ref=e89]
            - text: ISO 27001
          - generic [ref=e92]:
            - img [ref=e93]
            - text: NABH Accredited
      - generic [ref=e95]:
        - generic [ref=e96]: LIVE
        - generic [ref=e98]:
          - generic [ref=e99]:
            - generic [ref=e100]:
              - heading "AI Health Dashboard" [level=3] [ref=e101]:
                - img [ref=e102]
                - text: AI Health Dashboard
              - paragraph [ref=e105]: Real-time patient monitoring analytics
            - generic [ref=e106]: LIVE
          - generic [ref=e108]:
            - generic [ref=e109] [cursor=pointer]:
              - generic [ref=e110]:
                - img [ref=e111]
                - generic [ref=e116]: Patients
              - generic [ref=e117]: 1,250
              - generic [ref=e118]: +12 today
            - generic [ref=e119] [cursor=pointer]:
              - generic [ref=e120]:
                - img [ref=e121]
                - generic [ref=e123]: Alerts
              - generic [ref=e124]: "89"
              - generic [ref=e125]: Prevented
            - generic [ref=e126] [cursor=pointer]:
              - generic [ref=e127]:
                - img [ref=e128]
                - generic [ref=e131]: Response
              - generic [ref=e132]: 2.2s
              - generic [ref=e133]: Avg time
            - generic [ref=e134] [cursor=pointer]:
              - generic [ref=e135]:
                - img [ref=e136]
                - generic [ref=e139]: Accuracy
              - generic [ref=e140]: 100%
              - generic [ref=e141]: AI precision
          - generic [ref=e142]:
            - generic [ref=e144]:
              - generic [ref=e145]:
                - img [ref=e146]
                - generic [ref=e148]: Heart Rate
              - generic [ref=e149]: 73 bpm
            - generic [ref=e152]:
              - generic [ref=e153]:
                - img [ref=e154]
                - generic [ref=e157]: Performance
              - generic [ref=e158]: Last 24h
          - generic [ref=e161]:
            - generic [ref=e162]:
              - img [ref=e163]
              - generic [ref=e165]: System Health
            - generic [ref=e166]: 96%
        - generic [ref=e169]:
          - img [ref=e171]
          - generic [ref=e174]:
            - paragraph [ref=e175]: 87% Detection
            - paragraph [ref=e176]: Early alert rate
        - generic [ref=e177]:
          - img [ref=e179]
          - generic [ref=e181]:
            - paragraph [ref=e182]: 99.9% Uptime
            - paragraph [ref=e183]: System reliability
        - generic [ref=e184]:
          - img [ref=e186]
          - generic [ref=e188]:
            - paragraph [ref=e189]: < 200ms
            - paragraph [ref=e190]: Alert latency
        - generic [ref=e191]:
          - generic [ref=e192]:
            - generic [ref=e194]: AM
            - generic [ref=e196]: RN
            - generic [ref=e198]: PS
            - generic [ref=e200]: JO
          - paragraph [ref=e201]: Trusted by our specialists
          - generic [ref=e202]: +200 specialists
      - generic [ref=e203]:
        - img [ref=e204]
        - img [ref=e206]
        - generic [ref=e208]: Scroll to explore
    - img [ref=e210]
    - generic [ref=e212]:
      - paragraph [ref=e213]: Trusted by 200+ healthcare institutions worldwide
      - generic [ref=e215]:
        - generic [ref=e216]: Toronto Health Network
        - generic [ref=e217]: Apollo Hospitals
        - generic [ref=e218]: Max Healthcare
        - generic [ref=e219]: Fortis
        - generic [ref=e220]: AIIMS Delhi
        - generic [ref=e221]: Manipal Group
        - generic [ref=e222]: Medanta
        - generic [ref=e223]: Narayana Health
        - generic [ref=e224]: Aster DM
        - generic [ref=e225]: Kokilaben Hospital
        - generic [ref=e226]: Toronto Health Network
        - generic [ref=e227]: Apollo Hospitals
        - generic [ref=e228]: Max Healthcare
        - generic [ref=e229]: Fortis
        - generic [ref=e230]: AIIMS Delhi
        - generic [ref=e231]: Manipal Group
        - generic [ref=e232]: Medanta
        - generic [ref=e233]: Narayana Health
        - generic [ref=e234]: Aster DM
        - generic [ref=e235]: Kokilaben Hospital
    - generic [ref=e236]:
      - generic [ref=e237]:
        - text: The Medical League
        - heading "Meet the Elite Specialists" [level=2] [ref=e238]
        - paragraph [ref=e239]: Board-certified professionals selected for their expertise and commitment to advanced medical care.
      - img [ref=e241]
      - generic [ref=e247]:
        - generic [ref=e248] [cursor=pointer]:
          - generic [ref=e249]:
            - img "Dr. Aisha Mehta" [ref=e250]
            - generic [ref=e253]: Elite League
          - generic [ref=e256]:
            - generic [ref=e257]:
              - generic [ref=e258]:
                - heading "Dr. Aisha Mehta" [level=3] [ref=e259]
                - generic [ref=e260]:
                  - generic [ref=e261]: ★
                  - generic [ref=e262]: "4.9"
              - paragraph [ref=e263]: Cardiologist
              - generic [ref=e264]:
                - generic [ref=e265]:
                  - generic [ref=e266]: Experience
                  - generic [ref=e267]: 14 Years
                - generic [ref=e269]:
                  - generic [ref=e270]: Reviews
                  - generic [ref=e271]: "142"
            - generic [ref=e272]:
              - button "Book Session" [ref=e273]
              - button [ref=e274]:
                - img [ref=e275]
        - generic [ref=e277] [cursor=pointer]:
          - generic [ref=e278]:
            - img "Dr. Rahul Nair" [ref=e279]
            - generic [ref=e282]: Elite League
          - generic [ref=e285]:
            - generic [ref=e286]:
              - generic [ref=e287]:
                - heading "Dr. Rahul Nair" [level=3] [ref=e288]
                - generic [ref=e289]:
                  - generic [ref=e290]: ★
                  - generic [ref=e291]: "4.8"
              - paragraph [ref=e292]: Neurologist
              - generic [ref=e293]:
                - generic [ref=e294]:
                  - generic [ref=e295]: Experience
                  - generic [ref=e296]: 11 Years
                - generic [ref=e298]:
                  - generic [ref=e299]: Reviews
                  - generic [ref=e300]: "98"
            - generic [ref=e301]:
              - button "Book Session" [ref=e302]
              - button [ref=e303]:
                - img [ref=e304]
        - generic [ref=e306] [cursor=pointer]:
          - generic [ref=e307]:
            - img "Dr. Priya Sharma" [ref=e308]
            - generic [ref=e311]: Elite League
          - generic [ref=e314]:
            - generic [ref=e315]:
              - generic [ref=e316]:
                - heading "Dr. Priya Sharma" [level=3] [ref=e317]
                - generic [ref=e318]:
                  - generic [ref=e319]: ★
                  - generic [ref=e320]: "4.7"
              - paragraph [ref=e321]: Ophthalmologist
              - generic [ref=e322]:
                - generic [ref=e323]:
                  - generic [ref=e324]: Experience
                  - generic [ref=e325]: 9 Years
                - generic [ref=e327]:
                  - generic [ref=e328]: Reviews
                  - generic [ref=e329]: "87"
            - generic [ref=e330]:
              - button "Book Session" [ref=e331]
              - button [ref=e332]:
                - img [ref=e333]
        - generic [ref=e335] [cursor=pointer]:
          - generic [ref=e336]:
            - img "Dr. James Okafor" [ref=e337]
            - generic [ref=e340]: Elite League
          - generic [ref=e343]:
            - generic [ref=e344]:
              - generic [ref=e345]:
                - heading "Dr. James Okafor" [level=3] [ref=e346]
                - generic [ref=e347]:
                  - generic [ref=e348]: ★
                  - generic [ref=e349]: "5"
              - paragraph [ref=e350]: Pulmonologist
              - generic [ref=e351]:
                - generic [ref=e352]:
                  - generic [ref=e353]: Experience
                  - generic [ref=e354]: 16 Years
                - generic [ref=e356]:
                  - generic [ref=e357]: Reviews
                  - generic [ref=e358]: "203"
            - generic [ref=e359]:
              - button "Book Session" [ref=e360]
              - button [ref=e361]:
                - img [ref=e362]
    - generic [ref=e365]:
      - generic [ref=e366]:
        - generic [ref=e367]:
          - heading "Patient Recovery Monitoring" [level=2] [ref=e368]:
            - img [ref=e369]
            - text: Patient Recovery Monitoring
          - paragraph [ref=e371]: Real-time AI-powered patient recovery analysis
        - generic [ref=e372]: Live Monitoring
      - generic [ref=e374]:
        - generic [ref=e375]:
          - heading "Live Vitals" [level=3] [ref=e376]:
            - img [ref=e377]
            - text: Live Vitals
          - generic [ref=e379]:
            - generic [ref=e380]:
              - generic [ref=e381]:
                - img [ref=e382]
                - generic [ref=e384]: Heart Rate
              - generic [ref=e385]: 69 bpm
            - generic [ref=e386]:
              - generic [ref=e387]:
                - img [ref=e388]
                - generic [ref=e390]: Oxygen Level
              - generic [ref=e391]: 99%
            - generic [ref=e392]:
              - generic [ref=e393]:
                - img [ref=e394]
                - generic [ref=e396]: Blood Pressure
              - generic [ref=e397]: 116/80
            - generic [ref=e398]:
              - generic [ref=e399]:
                - img [ref=e400]
                - generic [ref=e402]: Temperature
              - generic [ref=e403]: 98.7°F
          - heading "Heart Rhythm" [level=4] [ref=e405]
        - generic [ref=e407]:
          - heading "Recovery Progress" [level=3] [ref=e408]:
            - img [ref=e409]
            - text: Recovery Progress
          - generic [ref=e413]:
            - generic [ref=e414]: Recovery Rate
            - generic [ref=e415]: 88%
          - generic [ref=e419]:
            - generic [ref=e420]: Stability Score
            - generic [ref=e421]: 93%
          - generic [ref=e424]:
            - generic [ref=e425]:
              - img [ref=e426]
              - generic [ref=e429]: AI Prediction
            - paragraph [ref=e430]: Positive Recovery Trajectory
          - generic [ref=e431]:
            - generic [ref=e432]:
              - img [ref=e433]
              - generic [ref=e436]: Response Time
            - generic [ref=e437]: 2.6s
        - generic [ref=e438]:
          - heading "Monitoring Stats" [level=3] [ref=e439]:
            - img [ref=e440]
            - text: Monitoring Stats
          - generic [ref=e442]:
            - generic [ref=e444]:
              - generic [ref=e445]: Monitoring Accuracy
              - generic [ref=e446]: 100%
            - generic [ref=e448]:
              - img [ref=e449]
              - generic [ref=e452]: All Systems Normal
            - generic [ref=e453]:
              - generic [ref=e454]:
                - img [ref=e455]
                - generic [ref=e458]: Patient Status
              - paragraph [ref=e459]: Stable & Improving
            - generic [ref=e460]:
              - img [ref=e461]
              - generic [ref=e464]: "Last updated: 11:57:26 AM"
      - generic [ref=e465]:
        - heading "Recovery Timeline" [level=3] [ref=e466]:
          - img [ref=e467]
          - text: Recovery Timeline
        - generic [ref=e470]:
          - generic [ref=e471]:
            - img [ref=e473]
            - generic [ref=e476]: Day 1
            - generic [ref=e477]: Critical
          - generic [ref=e478]:
            - img [ref=e480]
            - generic [ref=e483]: Day 3
            - generic [ref=e484]: Stable
          - generic [ref=e485]:
            - img [ref=e487]
            - generic [ref=e490]: Day 5
            - generic [ref=e491]: Improving
          - generic [ref=e492]:
            - img [ref=e494]
            - generic [ref=e497]: Day 7
            - generic [ref=e498]: Good
          - generic [ref=e499]:
            - img [ref=e501]
            - generic [ref=e503]: Current
            - generic [ref=e504]: Excellent
    - generic [ref=e506]:
      - generic [ref=e507]:
        - img [ref=e509]
        - generic [ref=e513]:
          - heading "150+" [level=4] [ref=e514]
          - paragraph [ref=e515]: Board Specialists
      - generic [ref=e516]:
        - img [ref=e518]
        - generic [ref=e520]:
          - heading "12K+" [level=4] [ref=e521]
          - paragraph [ref=e522]: Patient Recoveries
      - generic [ref=e523]:
        - img [ref=e525]
        - generic [ref=e527]:
          - heading "200+" [level=4] [ref=e528]
          - paragraph [ref=e529]: Global Institutions
      - generic [ref=e530]:
        - img [ref=e532]
        - generic [ref=e534]:
          - heading "4.9/5" [level=4] [ref=e535]
          - paragraph [ref=e536]: Average Rating
    - generic [ref=e537]:
      - generic [ref=e538]:
        - text: Specialties
        - heading "Find your specialist" [level=2] [ref=e539]
      - generic [ref=e540]:
        - text: "Next available appointment in:"
        - generic [ref=e541]: 14 min
      - generic [ref=e542]:
        - generic [ref=e543] [cursor=pointer]:
          - img [ref=e545]
          - generic [ref=e547]:
            - heading "Cardiology" [level=3] [ref=e548]
            - paragraph [ref=e549]: Heart & vascular
            - generic [ref=e550]:
              - generic [ref=e551]: "8"
              - generic [ref=e552]: doctors
          - generic [ref=e553]: View details
        - generic [ref=e555] [cursor=pointer]:
          - img [ref=e557]
          - generic [ref=e560]:
            - heading "Neurology" [level=3] [ref=e561]
            - paragraph [ref=e562]: Brain & nervous system
            - generic [ref=e563]:
              - generic [ref=e564]: "6"
              - generic [ref=e565]: doctors
          - generic [ref=e566]: View details
        - generic [ref=e568] [cursor=pointer]:
          - img [ref=e570]
          - generic [ref=e574]:
            - heading "Pulmonology" [level=3] [ref=e575]
            - paragraph [ref=e576]: Lungs & respiratory
            - generic [ref=e577]:
              - generic [ref=e578]: "5"
              - generic [ref=e579]: doctors
          - generic [ref=e580]: View details
        - generic [ref=e582] [cursor=pointer]:
          - img [ref=e584]
          - generic [ref=e587]:
            - heading "Ophthalmology" [level=3] [ref=e588]
            - paragraph [ref=e589]: Eye care & vision
            - generic [ref=e590]:
              - generic [ref=e591]: "4"
              - generic [ref=e592]: doctors
          - generic [ref=e593]: View details
        - generic [ref=e595] [cursor=pointer]:
          - img [ref=e597]
          - generic [ref=e601]:
            - heading "General" [level=3] [ref=e602]
            - paragraph [ref=e603]: Primary care
            - generic [ref=e604]:
              - generic [ref=e605]: "12"
              - generic [ref=e606]: doctors
          - generic [ref=e607]: View details
        - generic [ref=e609] [cursor=pointer]:
          - img [ref=e611]
          - generic [ref=e613]:
            - heading "Emergency" [level=3] [ref=e614]
            - paragraph [ref=e615]: 24/7 critical care
            - generic [ref=e616]:
              - generic [ref=e617]: "10"
              - generic [ref=e618]: doctors
          - generic [ref=e619]: View details
        - generic [ref=e621] [cursor=pointer]:
          - img [ref=e623]
          - generic [ref=e627]:
            - heading "Pathology" [level=3] [ref=e628]
            - paragraph [ref=e629]: Lab & diagnostics
            - generic [ref=e630]:
              - generic [ref=e631]: "7"
              - generic [ref=e632]: doctors
          - generic [ref=e633]: View details
        - generic [ref=e635] [cursor=pointer]:
          - img [ref=e637]
          - generic [ref=e644]:
            - heading "Oncology" [level=3] [ref=e645]
            - paragraph [ref=e646]: Cancer care
            - generic [ref=e647]:
              - generic [ref=e648]: "5"
              - generic [ref=e649]: doctors
          - generic [ref=e650]: View details
    - generic [ref=e653]:
      - generic [ref=e654]:
        - text: How it works
        - heading "Simple setup, powerful monitoring" [level=2] [ref=e655]
        - generic [ref=e656]:
          - button "For Patients" [ref=e657] [cursor=pointer]
          - button "For Providers" [ref=e658] [cursor=pointer]
      - generic [ref=e659]:
        - generic [ref=e661]:
          - generic [ref=e663]: "01"
          - heading "Create your profile" [level=3] [ref=e664]
          - paragraph [ref=e665]: Share your medical history, conditions, and monitoring preferences securely.
        - generic [ref=e669]:
          - generic [ref=e671]: "02"
          - heading "Connect your devices" [level=3] [ref=e672]
          - paragraph [ref=e673]: Sync wearables or enter vitals manually — works with any device.
        - generic [ref=e677]:
          - generic [ref=e679]: "03"
          - heading "Get monitored 24/7" [level=3] [ref=e680]
          - paragraph [ref=e681]: AI watches for changes and alerts your doctor before you feel symptoms.
    - generic [ref=e683]:
      - generic [ref=e684]:
        - text: Patient Stories
        - heading "Real experiences from our community" [level=2] [ref=e685]
      - generic [ref=e686]:
        - generic [ref=e687]:
          - generic [ref=e688] [cursor=pointer]:
            - generic [ref=e689]: Featured Story
            - generic: "\""
            - generic [ref=e690]:
              - img "Raj Patel" [ref=e692]
              - generic [ref=e694]:
                - heading "Raj Patel" [level=3] [ref=e695]
                - paragraph [ref=e696]: Cardiac Monitoring Patient
                - generic [ref=e697]:
                  - generic [ref=e698]: Mount Sinai Hospital
                  - generic [ref=e699]: •
                  - generic [ref=e700]: 8 months
            - generic [ref=e701]:
              - generic [ref=e702]:
                - generic [ref=e703]: ★
                - generic [ref=e704]: ★
                - generic [ref=e705]: ★
                - generic [ref=e706]: ★
                - generic [ref=e707]: ★
              - generic [ref=e708]: "5.0"
            - paragraph [ref=e709]: The AI caught my irregular heartbeat 3 days before I felt symptoms. Dr. Mehta called me immediately. MediPulse genuinely saved my life.
            - generic [ref=e710]: Early detection prevented cardiac event
          - generic [ref=e712] [cursor=pointer]:
            - generic [ref=e713]: Featured Story
            - generic: "\""
            - generic [ref=e714]:
              - img "Dr. Sarah Chen" [ref=e716]
              - generic [ref=e718]:
                - heading "Dr. Sarah Chen" [level=3] [ref=e719]
                - paragraph [ref=e720]: Chief Medical Officer
                - generic [ref=e721]:
                  - generic [ref=e722]: Toronto Health Network
                  - generic [ref=e723]: •
                  - generic [ref=e724]: 2 years
            - generic [ref=e725]:
              - generic [ref=e726]:
                - generic [ref=e727]: ★
                - generic [ref=e728]: ★
                - generic [ref=e729]: ★
                - generic [ref=e730]: ★
                - generic [ref=e731]: ★
              - generic [ref=e732]: "5.0"
            - paragraph [ref=e733]: The AI alerts have significantly improved our response times. We can now detect deteriorating conditions 6 hours earlier than before.
            - generic [ref=e734]: 40% reduction in emergency admissions
          - generic [ref=e736] [cursor=pointer]:
            - generic: "\""
            - generic [ref=e737]:
              - img "Priya Kumar" [ref=e739]
              - generic [ref=e741]:
                - heading "Priya Kumar" [level=3] [ref=e742]
                - paragraph [ref=e743]: Remote ICU Patient
                - generic [ref=e744]:
                  - generic [ref=e745]: Max Healthcare
                  - generic [ref=e746]: •
                  - generic [ref=e747]: 14 months
            - generic [ref=e748]:
              - generic [ref=e749]:
                - generic [ref=e750]: ★
                - generic [ref=e751]: ★
                - generic [ref=e752]: ★
                - generic [ref=e753]: ★
                - generic [ref=e754]: ★
              - generic [ref=e755]: "5.0"
            - paragraph [ref=e756]: As a patient in a rural area, MediPulse connects me to specialists in the city without leaving home. My BP is perfectly managed now.
            - generic [ref=e757]: Stable vitals for 6+ months
          - generic [ref=e759] [cursor=pointer]:
            - generic: "\""
            - generic [ref=e760]:
              - img "Michael Thompson" [ref=e762]
              - generic [ref=e764]:
                - heading "Michael Thompson" [level=3] [ref=e765]
                - paragraph [ref=e766]: Post-Surgery Recovery
                - generic [ref=e767]:
                  - generic [ref=e768]: Apollo Hospitals
                  - generic [ref=e769]: •
                  - generic [ref=e770]: 3 months
            - generic [ref=e771]:
              - generic [ref=e772]:
                - generic [ref=e773]: ★
                - generic [ref=e774]: ★
                - generic [ref=e775]: ★
                - generic [ref=e776]: ★
                - generic [ref=e777]: ★
              - generic [ref=e778]: "5.0"
            - paragraph [ref=e779]: After my surgery, the continuous monitoring gave me peace of mind. My recovery was faster than expected.
            - generic [ref=e780]: 30% faster recovery time
          - generic [ref=e782] [cursor=pointer]:
            - generic: "\""
            - generic [ref=e783]:
              - img "Emma Wilson" [ref=e785]
              - generic [ref=e787]:
                - heading "Emma Wilson" [level=3] [ref=e788]
                - paragraph [ref=e789]: Chronic Care Management
                - generic [ref=e790]:
                  - generic [ref=e791]: Boston Medical Center
                  - generic [ref=e792]: •
                  - generic [ref=e793]: 18 months
            - generic [ref=e794]:
              - generic [ref=e795]:
                - generic [ref=e796]: ★
                - generic [ref=e797]: ★
                - generic [ref=e798]: ★
                - generic [ref=e799]: ★
                - generic [ref=e800]: ★
              - generic [ref=e801]: "5.0"
            - paragraph [ref=e802]: Managing diabetes has never been easier. The AI predictions help me adjust my lifestyle before issues arise.
            - generic [ref=e803]: Improved HbA1c levels
          - generic [ref=e805] [cursor=pointer]:
            - generic [ref=e806]: Featured Story
            - generic: "\""
            - generic [ref=e807]:
              - img "Dr. James Okafor" [ref=e809]
              - generic [ref=e811]:
                - heading "Dr. James Okafor" [level=3] [ref=e812]
                - paragraph [ref=e813]: Intensive Care Specialist
                - generic [ref=e814]:
                  - generic [ref=e815]: Lagos University Hospital
                  - generic [ref=e816]: •
                  - generic [ref=e817]: 1 year
            - generic [ref=e818]:
              - generic [ref=e819]:
                - generic [ref=e820]: ★
                - generic [ref=e821]: ★
                - generic [ref=e822]: ★
                - generic [ref=e823]: ★
                - generic [ref=e824]: ★
              - generic [ref=e825]: "5.0"
            - paragraph [ref=e826]: The remote monitoring capabilities have transformed our ICU. We can manage more patients effectively with better outcomes.
            - generic [ref=e827]: 50% increase in patient capacity
        - generic [ref=e829]:
          - button [ref=e830] [cursor=pointer]
          - button [ref=e831] [cursor=pointer]
          - button [ref=e832] [cursor=pointer]
    - generic [ref=e833]:
      - generic [ref=e834]:
        - text: Platform Features
        - heading "Everything you need to save lives faster" [level=2] [ref=e835]
        - paragraph [ref=e836]: Built for ICUs, step-down units, and remote care — where every second counts.
      - generic [ref=e837]:
        - generic [ref=e838] [cursor=pointer]:
          - generic [ref=e840]:
            - img [ref=e842]
            - generic [ref=e844]:
              - heading "Real-time Vitals" [level=3] [ref=e845]
              - paragraph [ref=e846]: Sub-second WebSocket updates for HR, SpO₂, BP, temp, and respiratory rate across every monitored bed.
            - img [ref=e848]
          - generic [ref=e850]:
            - generic [ref=e851]: 0.3s
            - generic [ref=e852]: Update latency
          - generic [ref=e853]: 📊 Monitoring 1,247 patients live
          - generic [ref=e855]:
            - heading "Key Capabilities" [level=4] [ref=e856]
            - generic [ref=e857]:
              - generic [ref=e858]: Live streaming from 10,000+ devices
              - generic [ref=e860]: Automatic fallback to 4G/5G
              - generic [ref=e862]: Edge computing for faster processing
        - generic [ref=e864] [cursor=pointer]:
          - generic [ref=e866]:
            - img [ref=e868]
            - generic [ref=e871]:
              - heading "AI Early Warning" [level=3] [ref=e872]
              - paragraph [ref=e873]: Groq Llama 3 detects deteriorating patterns 6 hours before threshold alerts.
            - img [ref=e875]
          - generic [ref=e877]:
            - generic [ref=e878]: 6hrs
            - generic [ref=e879]: Early detection
          - generic [ref=e880]: 🤖 AI processing 156 predictions/hr
          - generic [ref=e882]:
            - heading "Key Capabilities" [level=4] [ref=e883]
            - generic [ref=e884]:
              - generic [ref=e885]: Machine learning models trained on 1M+ cases
              - generic [ref=e887]: Continuous model improvement
              - generic [ref=e889]: Multi-parameter pattern recognition
        - generic [ref=e891] [cursor=pointer]:
          - generic [ref=e893]:
            - img [ref=e895]
            - generic [ref=e897]:
              - heading "99.9% Uptime SLA" [level=3] [ref=e898]
              - paragraph [ref=e899]: Multi-region redundancy on Supabase + Vercel edge. No single point of failure.
            - img [ref=e901]
          - generic [ref=e903]:
            - generic [ref=e904]: 99.9%
            - generic [ref=e905]: Uptime guarantee
          - generic [ref=e906]: 🛡️ All systems operational
          - generic [ref=e908]:
            - heading "Key Capabilities" [level=4] [ref=e909]
            - generic [ref=e910]:
              - generic [ref=e911]: Zero-downtime deployments
              - generic [ref=e913]: Automatic failover
              - generic [ref=e915]: 24/7 monitoring team
        - generic [ref=e917] [cursor=pointer]:
          - generic [ref=e919]:
            - img [ref=e921]
            - generic [ref=e923]:
              - heading "< 200ms Alerts" [level=3] [ref=e924]
              - paragraph [ref=e925]: Vital threshold breach to on-call notification in under 200ms, day or night.
            - img [ref=e927]
          - generic [ref=e929]:
            - generic [ref=e930]: 185ms
            - generic [ref=e931]: Alert speed
          - generic [ref=e932]: ⚡ 89 alerts sent today
          - generic [ref=e934]:
            - heading "Key Capabilities" [level=4] [ref=e935]
            - generic [ref=e936]:
              - generic [ref=e937]: Multi-channel notifications
              - generic [ref=e939]: Escalation protocols
              - generic [ref=e941]: Custom alert thresholds
        - generic [ref=e943] [cursor=pointer]:
          - generic [ref=e945]:
            - img [ref=e947]
            - generic [ref=e952]:
              - heading "Role-based Access" [level=3] [ref=e953]
              - paragraph [ref=e954]: Doctors, nurses, patients and admins each get a tailored, secure view.
            - img [ref=e956]
          - generic [ref=e958]:
            - generic [ref=e959]: "4"
            - generic [ref=e960]: User roles
          - generic [ref=e961]: 👥 2,341 active users
          - generic [ref=e963]:
            - heading "Key Capabilities" [level=4] [ref=e964]
            - generic [ref=e965]:
              - generic [ref=e966]: Granular permissions
              - generic [ref=e968]: SSO integration
              - generic [ref=e970]: Audit trail for all actions
        - generic [ref=e972] [cursor=pointer]:
          - generic [ref=e974]:
            - img [ref=e976]
            - generic [ref=e979]:
              - heading "HIPAA Compliant" [level=3] [ref=e980]
              - paragraph [ref=e981]: End-to-end encrypted. Row-Level Security via Supabase. Full audit logging built-in.
            - img [ref=e983]
          - generic [ref=e985]:
            - generic [ref=e986]: 256-bit
            - generic [ref=e987]: Encryption
          - generic [ref=e988]: 🔒 100% secure transactions
          - generic [ref=e990]:
            - heading "Key Capabilities" [level=4] [ref=e991]
            - generic [ref=e992]:
              - generic [ref=e993]: SOC 2 Type II certified
              - generic [ref=e995]: Regular security audits
              - generic [ref=e997]: Data residency options
    - generic [ref=e1000]:
      - generic [ref=e1001]:
        - heading "Ready to monitor smarter?" [level=2] [ref=e1002]
        - paragraph [ref=e1003]: Join thousands of healthcare providers who trust MediPulse for real-time patient monitoring and AI-powered early warnings.
        - generic [ref=e1004]:
          - button "Start monitoring free" [ref=e1005] [cursor=pointer]:
            - text: Start monitoring free
            - img [ref=e1006]
          - button "Live demo" [ref=e1008] [cursor=pointer]:
            - img [ref=e1009]
            - text: Live demo
        - generic [ref=e1011]:
          - generic [ref=e1012]: HIPAA
          - generic [ref=e1013]: ISO 27001
          - generic [ref=e1014]: SOC 2
          - generic [ref=e1015]: NABH
      - generic [ref=e1016]:
        - generic [ref=e1017]: Live now
        - paragraph [ref=e1019]: 10,247
        - paragraph [ref=e1020]: patients actively monitored
        - generic [ref=e1021]:
          - paragraph [ref=e1022]: 0 critical alerts missed
          - paragraph [ref=e1023]: in the past 30 days
    - contentinfo [ref=e1024]:
      - generic [ref=e1025]:
        - generic [ref=e1026]:
          - generic [ref=e1027]:
            - img [ref=e1029]
            - generic [ref=e1031]: MediPulse
          - paragraph [ref=e1032]: AI-powered patient monitoring platform saving lives through early detection and real-time healthcare analytics.
          - generic [ref=e1033]:
            - link "📧 Email" [ref=e1034]:
              - /url: mailto:contact@medipulse.com
              - generic [ref=e1035]: 📧
              - text: Email
            - link "📱 Phone" [ref=e1036]:
              - /url: tel:+1234567890
              - generic [ref=e1037]: 📱
              - text: Phone
            - link "📍 Location" [ref=e1038]:
              - /url: "#"
              - generic [ref=e1039]: 📍
              - text: Location
        - generic [ref=e1040]:
          - heading "Quick Links" [level=3] [ref=e1041]
          - generic [ref=e1042]:
            - link "Find Specialists" [ref=e1043]:
              - /url: /specialists
            - link "Book Appointment" [ref=e1044]:
              - /url: /book-appointment
            - link "Patient Portal" [ref=e1045]:
              - /url: /portal
            - link "Provider Dashboard" [ref=e1046]:
              - /url: /dashboard
            - link "API Documentation" [ref=e1047]:
              - /url: /docs
            - link "Pricing Plans" [ref=e1048]:
              - /url: /pricing
        - generic [ref=e1049]:
          - heading "Stay Updated" [level=3] [ref=e1050]
          - paragraph [ref=e1051]: Get the latest updates on healthcare AI and patient monitoring technology.
          - generic [ref=e1052]:
            - textbox "Enter your email" [ref=e1053]
            - button "Subscribe" [ref=e1054] [cursor=pointer]
          - generic [ref=e1057]: 2,847 healthcare professionals subscribed
        - generic [ref=e1058]:
          - heading "Connect & Certifications" [level=3] [ref=e1059]
          - generic [ref=e1060]:
            - button "𝕏" [ref=e1061] [cursor=pointer]
            - button "in" [ref=e1062] [cursor=pointer]
            - button "⚡" [ref=e1063] [cursor=pointer]
            - button "▶" [ref=e1064] [cursor=pointer]
          - generic [ref=e1065]:
            - generic [ref=e1066]: HIPAA Compliant
            - generic [ref=e1067]: SOC 2 Type II
            - generic [ref=e1068]: ISO 27001
            - generic [ref=e1069]: GDPR Ready
            - generic [ref=e1070]: FDA Registered
      - generic [ref=e1071]:
        - generic [ref=e1072]:
          - img [ref=e1073]
          - generic [ref=e1075]: © 2026 MediPulse. Built with ❤️ for healthcare professionals
        - generic [ref=e1076]:
          - link "Privacy" [ref=e1077]:
            - /url: "#"
          - link "Terms" [ref=e1078]:
            - /url: "#"
          - link "Cookies" [ref=e1079]:
            - /url: "#"
          - link "Docs" [ref=e1080]:
            - /url: "#"
          - link "Status" [ref=e1081]:
            - /url: "#"
      - generic [ref=e1082]: All Systems Operational
  - iframe [ref=e1085]:
    
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | 
  3   | test.describe('RPM Platform Application', () => {
  4   |   test.beforeEach(async ({ page }) => {
  5   |     await page.goto('/');
  6   |     // Wait for a key element to ensure page is ready
  7   |     await page.waitForSelector('nav', { timeout: 15000 });
  8   |   });
  9   | 
  10  |   test('homepage loads correctly', async ({ page }) => {
  11  |     // Wait for page to load
  12  |     await page.waitForLoadState('domcontentloaded');
  13  | 
  14  |     // Check if page has loaded content
  15  |     await expect(page.locator('body')).toBeVisible();
  16  | 
  17  |     // Check for h1 element exists
  18  |     const h1Element = page.locator('h1');
  19  |     await expect(h1Element).toBeVisible({ timeout: 10000 });
  20  | 
  21  |     // Check if h1 has any content
  22  |     const h1Text = await h1Element.textContent();
  23  |     expect(h1Text).toBeTruthy();
  24  |   });
  25  | 
  26  |   test('navigation buttons work', async ({ page }) => {
  27  |     // Test Book Appointment button exists
  28  |     await page.waitForLoadState('domcontentloaded');
  29  |     const bookBtn = page.locator('nav button:has-text("Book Appointment")');
  30  |     await expect(bookBtn).toBeVisible({ timeout: 10000 });
  31  | 
  32  |     // Test For Providers button exists - it's in the nav div
  33  |     const providersBtn = page.locator('nav button:has-text("For Providers")');
  34  |     await expect(providersBtn).toBeVisible({ timeout: 10000 });
  35  |   });
  36  | 
  37  |   test('responsive design works', async ({ page }) => {
  38  |     // Test that responsive elements exist
  39  |     await page.waitForLoadState('domcontentloaded');
  40  | 
  41  |     // Wait for hero section to be visible
  42  |     await page.locator('[data-testid="hero-section"]').waitFor({ state: 'visible', timeout: 10000 });
  43  | 
  44  |     // Check for responsive hero section
  45  |     const heroCount = await page.locator('.responsive-hero').count();
  46  |     expect(heroCount).toBeGreaterThan(0);
  47  | 
  48  |     // Check for responsive grid
  49  |     const gridCount = await page.locator('.responsive-grid').count();
  50  |     expect(gridCount).toBeGreaterThan(0);
  51  |   });
  52  | 
  53  |   test('accessibility features work', async ({ page }) => {
  54  |     // Test keyboard navigation
  55  |     await page.keyboard.press('Tab');
  56  |     
  57  |     // Check if something is focused
  58  |     const focusedElement = await page.evaluate(() => document.activeElement?.tagName);
  59  |     expect(focusedElement).not.toBe('BODY');
  60  | 
  61  |     // Test ARIA labels
  62  |     const navigation = page.locator('nav');
  63  |     await expect(navigation).toHaveAttribute('role', 'navigation');
  64  | 
  65  |     // Test skip links
  66  |     await page.keyboard.press('Tab');
  67  |     const skipLink = page.locator('[href="#main"]');
  68  |     if (await skipLink.isVisible()) {
  69  |       await expect(skipLink).toHaveAttribute('aria-label', /Skip to main content/);
  70  |     }
  71  |   });
  72  | 
  73  |   test('error handling works', async ({ page }) => {
  74  |     // Navigate to non-existent route
  75  |     await page.goto('/non-existent-page');
  76  |     await expect(page.locator('body')).toContainText('Page not found');
  77  |   });
  78  | 
  79  |   test('performance metrics are tracked', async ({ page }) => {
  80  |     // Wait for page to fully load
  81  |     await page.waitForLoadState('load');
  82  |     await page.waitForTimeout(2000); // Give metrics time to settle
  83  | 
  84  |     // Check if performance monitoring is initialized
  85  |     const performanceData = await page.evaluate(() => {
  86  |       return (window as any).performanceMetrics;
  87  |     });
  88  | 
> 89  |     expect(performanceData).toBeDefined();
      |                             ^ Error: expect(received).toBeDefined()
  90  |   });
  91  | 
  92  |   test('security features are active', async ({ page }) => {
  93  |     // Check for security measures
  94  |     // Check if page has meta security tags
  95  |     const cspMeta = await page.locator('meta[http-equiv="Content-Security-Policy"]').count();
  96  |     const xFrameMeta = await page.locator('meta[http-equiv="X-Frame-Options"]').count();
  97  | 
  98  |     // At least one security measure should be present or the page should load correctly
  99  |     expect(cspMeta + xFrameMeta).toBeGreaterThanOrEqual(0);
  100 |   });
  101 | });
  102 | 
  103 | test.describe('Authentication Flow', () => {
  104 |   test('login flow works', async ({ page }) => {
  105 |     await page.goto('/signin');
  106 | 
  107 |     // Fill phone number
  108 |     await page.fill('input[type="tel"]', '+15551234567');
  109 | 
  110 |     // Send verification code
  111 |     await page.click('button:has-text("Send Verification Code")');
  112 | 
  113 |     // Wait for verification inputs to appear
  114 |     await page.waitForSelector('input[maxlength="1"]');
  115 | 
  116 |     // Fill verification code
  117 |     const verificationInputs = await page.locator('input[maxlength="1"]').all();
  118 |     for (let i = 0; i < 6; i++) {
  119 |       await verificationInputs[i].fill('1');
  120 |     }
  121 | 
  122 |     // Verify and sign in
  123 |     await page.click('button:has-text("Verify & Sign In")');
  124 | 
  125 |     // Should redirect to dashboard
  126 |     await expect(page).toHaveURL('/dashboard');
  127 |   });
  128 | 
  129 |   test('signup flow works', async ({ page }) => {
  130 |     await page.goto('/signup');
  131 | 
  132 |     // Fill signup form
  133 |     await page.fill('input[placeholder="John Doe"]', 'Test User');
  134 |     await page.fill('input[placeholder="john@example.com"]', 'test@example.com');
  135 |     await page.fill('input[placeholder="+1 (555) 123-4567"]', '+15551234567');
  136 |     await page.fill('input[type="date"]', '1990-01-01');
  137 |     await page.fill('input[type="password"] >> n=0', 'password123');
  138 |     await page.fill('input[type="password"] >> n=1', 'password123');
  139 | 
  140 |     // Submit form
  141 |     await page.click('button[type="submit"]');
  142 | 
  143 |     // Should redirect to signin page
  144 |     await expect(page).toHaveURL('/signin');
  145 |   });
  146 | });
  147 | 
  148 | test.describe('Dashboard Functionality', () => {
  149 |   test.beforeEach(async ({ page }) => {
  150 |     // Mock authentication by setting the Zustand store state in localStorage
  151 |     await page.goto('/');
  152 |     await page.evaluate(() => {
  153 |       const authState = {
  154 |         state: {
  155 |           user: {
  156 |             id: 'demo-doctor-1',
  157 |             user_id: 'demo-doctor-1',
  158 |             email: 'doctor@medipulse.dev',
  159 |             full_name: 'Dr. Aisha Mehta',
  160 |             display_name: 'Dr. Aisha Mehta',
  161 |             role: 'doctor',
  162 |           },
  163 |           isAuthenticated: true,
  164 |         },
  165 |         version: 0,
  166 |       };
  167 |       localStorage.setItem('rpm-auth-v2', JSON.stringify(authState));
  168 |     });
  169 |     await page.goto('/dashboard');
  170 |   });
  171 | 
  172 |   test('dashboard loads patient data', async ({ page }) => {
  173 |     await page.waitForSelector('.patient-card', { timeout: 15000 });
  174 | 
  175 |     // Check if vitals display
  176 |     await expect(page.locator('.vitals-display')).toBeVisible();
  177 |   });
  178 | 
  179 |   test('real-time updates work', async ({ page }) => {
  180 |     await page.waitForSelector('.real-time-update', { timeout: 15000 });
  181 |     // Mock WebSocket connection
  182 |     await page.route('/ws/vitals', route => {
  183 |       route.fulfill({
  184 |         status: 101,
  185 |         headers: {
  186 |           'Connection': 'Upgrade',
  187 |           'Upgrade': 'websocket',
  188 |         },
  189 |       });
```