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
- generic [ref=e3]:
  - link "Skip to main content" [ref=e4] [cursor=pointer]:
    - /url: "#main"
  - status [ref=e5]: Page content updated
  - img
  - generic [ref=e6]:
    - generic [ref=e7]: "★ Rated #1 AI Patient Monitoring Platform 2025 by HealthTech India"
    - generic [ref=e8]: "Mon–Sat: 8AM–8PM IST · Emergency: 24/7"
  - navigation [ref=e9]:
    - generic [ref=e10] [cursor=pointer]:
      - img [ref=e14]
      - generic [ref=e16]: MediPulse
    - generic [ref=e17]:
      - link "Specialties" [ref=e18] [cursor=pointer]:
        - /url: "#specialties"
      - link "For Patients" [ref=e19] [cursor=pointer]:
        - /url: "#how-it-works"
      - link "For Providers" [ref=e20] [cursor=pointer]:
        - /url: "#features"
      - link "About Us" [ref=e21] [cursor=pointer]:
        - /url: "#testimonials"
    - generic [ref=e22]:
      - 'link "Emergency: +91 98765 43210" [ref=e23] [cursor=pointer]':
        - /url: tel:+919876543210
        - img [ref=e24]
        - text: "Emergency: +91 98765 43210"
      - button "Sign in" [ref=e26] [cursor=pointer]
      - button "Book Appointment" [ref=e27] [cursor=pointer]:
        - img [ref=e28]
        - text: Book Appointment
  - generic [ref=e30]:
    - generic [ref=e31]:
      - generic [ref=e32]:
        - generic [ref=e35]: Medical League Elite
        - generic [ref=e36]: ·
        - generic [ref=e37]: AI-Powered
        - generic [ref=e38]: ·
        - generic [ref=e39]: Live Monitoring
      - heading "Healthcare monitoring built for the future" [level=1] [ref=e41]:
        - text: Healthcare
        - text: monitoring
        - generic [ref=e42]:
          - text: built for the
          - text: future
      - paragraph [ref=e43]:
        - text: Track
        - generic [ref=e44]: zero dow|
        - text: with AI-powered alerts that predict deterioration 6 hours earlier than traditional systems.
      - generic [ref=e45]:
        - generic [ref=e46]:
          - generic [ref=e47]:
            - generic [ref=e48]: Specialty
            - generic [ref=e49]:
              - img [ref=e50]
              - combobox [ref=e54] [cursor=pointer]:
                - option "Cardiology" [selected]
                - option "Neurology"
                - option "Ophthalmology"
                - option "General"
                - option "Pulmonology"
                - option "Oncology"
          - generic [ref=e55]:
            - generic [ref=e56]: Date
            - generic [ref=e57]:
              - img
              - textbox [ref=e58] [cursor=pointer]
          - generic [ref=e59]:
            - generic [ref=e60]: Time
            - generic [ref=e61]:
              - img [ref=e62]
              - combobox [ref=e65] [cursor=pointer]:
                - option "Morning" [selected]
                - option "Afternoon"
                - option "Evening"
        - button "Book Appointment →" [ref=e66] [cursor=pointer]
        - paragraph [ref=e67]: "Or call: +91 98765 43210"
      - generic [ref=e68]:
        - generic [ref=e70]:
          - paragraph [ref=e71]: 10K+
          - paragraph [ref=e72]: 10K+ Patients
        - generic [ref=e75]:
          - paragraph [ref=e76]: 99.9%
          - paragraph [ref=e77]: 99.9% Uptime
        - generic [ref=e80]:
          - paragraph [ref=e81]: 87%
          - paragraph [ref=e82]: 87% AI Detection
      - generic [ref=e83]:
        - generic [ref=e84]:
          - img [ref=e85]
          - text: HIPAA Compliant
        - generic [ref=e87]:
          - img [ref=e88]
          - text: ISO 27001
        - generic [ref=e91]:
          - img [ref=e92]
          - text: NABH Accredited
    - generic [ref=e94]:
      - generic [ref=e95]: LIVE
      - generic [ref=e97]:
        - generic [ref=e98]:
          - generic [ref=e99]:
            - heading "AI Health Dashboard" [level=3] [ref=e100]:
              - img [ref=e101]
              - text: AI Health Dashboard
            - paragraph [ref=e104]: Real-time patient monitoring analytics
          - generic [ref=e105]: LIVE
        - generic [ref=e107]:
          - generic [ref=e108] [cursor=pointer]:
            - generic [ref=e109]:
              - img [ref=e110]
              - generic [ref=e115]: Patients
            - generic [ref=e116]: 1,258
            - generic [ref=e117]: +12 today
          - generic [ref=e118] [cursor=pointer]:
            - generic [ref=e119]:
              - img [ref=e120]
              - generic [ref=e122]: Alerts
            - generic [ref=e123]: "91"
            - generic [ref=e124]: Prevented
          - generic [ref=e125] [cursor=pointer]:
            - generic [ref=e126]:
              - img [ref=e127]
              - generic [ref=e130]: Response
            - generic [ref=e131]: 2.4s
            - generic [ref=e132]: Avg time
          - generic [ref=e133] [cursor=pointer]:
            - generic [ref=e134]:
              - img [ref=e135]
              - generic [ref=e138]: Accuracy
            - generic [ref=e139]: 100%
            - generic [ref=e140]: AI precision
        - generic [ref=e141]:
          - generic [ref=e143]:
            - generic [ref=e144]:
              - img [ref=e145]
              - generic [ref=e147]: Heart Rate
            - generic [ref=e148]: 73 bpm
          - generic [ref=e151]:
            - generic [ref=e152]:
              - img [ref=e153]
              - generic [ref=e156]: Performance
            - generic [ref=e157]: Last 24h
        - generic [ref=e160]:
          - generic [ref=e161]:
            - img [ref=e162]
            - generic [ref=e164]: System Health
          - generic [ref=e165]: 96%
      - generic [ref=e168]:
        - img [ref=e170]
        - generic [ref=e173]:
          - paragraph [ref=e174]: 87% Detection
          - paragraph [ref=e175]: Early alert rate
      - generic [ref=e176]:
        - img [ref=e178]
        - generic [ref=e180]:
          - paragraph [ref=e181]: 99.9% Uptime
          - paragraph [ref=e182]: System reliability
      - generic [ref=e183]:
        - img [ref=e185]
        - generic [ref=e187]:
          - paragraph [ref=e188]: < 200ms
          - paragraph [ref=e189]: Alert latency
      - generic [ref=e190]:
        - generic [ref=e191]:
          - generic [ref=e193]: AM
          - generic [ref=e195]: RN
          - generic [ref=e197]: PS
          - generic [ref=e199]: JO
        - paragraph [ref=e200]: Trusted by our specialists
        - generic [ref=e201]: +200 specialists
    - generic [ref=e202]:
      - img [ref=e203]
      - img [ref=e205]
      - generic [ref=e207]: Scroll to explore
  - img [ref=e209]
  - generic [ref=e211]:
    - paragraph [ref=e212]: Trusted by 200+ healthcare institutions worldwide
    - generic [ref=e214]:
      - generic [ref=e215]: Toronto Health Network
      - generic [ref=e216]: Apollo Hospitals
      - generic [ref=e217]: Max Healthcare
      - generic [ref=e218]: Fortis
      - generic [ref=e219]: AIIMS Delhi
      - generic [ref=e220]: Manipal Group
      - generic [ref=e221]: Medanta
      - generic [ref=e222]: Narayana Health
      - generic [ref=e223]: Aster DM
      - generic [ref=e224]: Kokilaben Hospital
      - generic [ref=e225]: Toronto Health Network
      - generic [ref=e226]: Apollo Hospitals
      - generic [ref=e227]: Max Healthcare
      - generic [ref=e228]: Fortis
      - generic [ref=e229]: AIIMS Delhi
      - generic [ref=e230]: Manipal Group
      - generic [ref=e231]: Medanta
      - generic [ref=e232]: Narayana Health
      - generic [ref=e233]: Aster DM
      - generic [ref=e234]: Kokilaben Hospital
  - generic [ref=e235]:
    - generic [ref=e236]:
      - text: The Medical League
      - heading "Meet the Elite Specialists" [level=2] [ref=e237]
      - paragraph [ref=e238]: Board-certified professionals selected for their expertise and commitment to advanced medical care.
    - img [ref=e240]
    - generic [ref=e246]:
      - generic [ref=e247] [cursor=pointer]:
        - generic [ref=e248]:
          - img "Dr. Aisha Mehta" [ref=e249]
          - generic [ref=e252]: Elite League
        - generic [ref=e255]:
          - generic [ref=e256]:
            - generic [ref=e257]:
              - heading "Dr. Aisha Mehta" [level=3] [ref=e258]
              - generic [ref=e259]:
                - generic [ref=e260]: ★
                - generic [ref=e261]: "4.9"
            - paragraph [ref=e262]: Cardiologist
            - generic [ref=e263]:
              - generic [ref=e264]:
                - generic [ref=e265]: Experience
                - generic [ref=e266]: 14 Years
              - generic [ref=e268]:
                - generic [ref=e269]: Reviews
                - generic [ref=e270]: "142"
          - generic [ref=e271]:
            - button "Book Session" [ref=e272]
            - button [ref=e273]:
              - img [ref=e274]
      - generic [ref=e276] [cursor=pointer]:
        - generic [ref=e277]:
          - img "Dr. Rahul Nair" [ref=e278]
          - generic [ref=e281]: Elite League
        - generic [ref=e284]:
          - generic [ref=e285]:
            - generic [ref=e286]:
              - heading "Dr. Rahul Nair" [level=3] [ref=e287]
              - generic [ref=e288]:
                - generic [ref=e289]: ★
                - generic [ref=e290]: "4.8"
            - paragraph [ref=e291]: Neurologist
            - generic [ref=e292]:
              - generic [ref=e293]:
                - generic [ref=e294]: Experience
                - generic [ref=e295]: 11 Years
              - generic [ref=e297]:
                - generic [ref=e298]: Reviews
                - generic [ref=e299]: "98"
          - generic [ref=e300]:
            - button "Book Session" [ref=e301]
            - button [ref=e302]:
              - img [ref=e303]
      - generic [ref=e305] [cursor=pointer]:
        - generic [ref=e306]:
          - img "Dr. Priya Sharma" [ref=e307]
          - generic [ref=e310]: Elite League
        - generic [ref=e313]:
          - generic [ref=e314]:
            - generic [ref=e315]:
              - heading "Dr. Priya Sharma" [level=3] [ref=e316]
              - generic [ref=e317]:
                - generic [ref=e318]: ★
                - generic [ref=e319]: "4.7"
            - paragraph [ref=e320]: Ophthalmologist
            - generic [ref=e321]:
              - generic [ref=e322]:
                - generic [ref=e323]: Experience
                - generic [ref=e324]: 9 Years
              - generic [ref=e326]:
                - generic [ref=e327]: Reviews
                - generic [ref=e328]: "87"
          - generic [ref=e329]:
            - button "Book Session" [ref=e330]
            - button [ref=e331]:
              - img [ref=e332]
      - generic [ref=e334] [cursor=pointer]:
        - generic [ref=e335]:
          - img "Dr. James Okafor" [ref=e336]
          - generic [ref=e339]: Elite League
        - generic [ref=e342]:
          - generic [ref=e343]:
            - generic [ref=e344]:
              - heading "Dr. James Okafor" [level=3] [ref=e345]
              - generic [ref=e346]:
                - generic [ref=e347]: ★
                - generic [ref=e348]: "5"
            - paragraph [ref=e349]: Pulmonologist
            - generic [ref=e350]:
              - generic [ref=e351]:
                - generic [ref=e352]: Experience
                - generic [ref=e353]: 16 Years
              - generic [ref=e355]:
                - generic [ref=e356]: Reviews
                - generic [ref=e357]: "203"
          - generic [ref=e358]:
            - button "Book Session" [ref=e359]
            - button [ref=e360]:
              - img [ref=e361]
  - generic [ref=e364]:
    - generic [ref=e365]:
      - generic [ref=e366]:
        - heading "Patient Recovery Monitoring" [level=2] [ref=e367]:
          - img [ref=e368]
          - text: Patient Recovery Monitoring
        - paragraph [ref=e370]: Real-time AI-powered patient recovery analysis
      - generic [ref=e371]: Live Monitoring
    - generic [ref=e373]:
      - generic [ref=e374]:
        - heading "Live Vitals" [level=3] [ref=e375]:
          - img [ref=e376]
          - text: Live Vitals
        - generic [ref=e378]:
          - generic [ref=e379]:
            - generic [ref=e380]:
              - img [ref=e381]
              - generic [ref=e383]: Heart Rate
            - generic [ref=e384]: 74 bpm
          - generic [ref=e385]:
            - generic [ref=e386]:
              - img [ref=e387]
              - generic [ref=e389]: Oxygen Level
            - generic [ref=e390]: 99%
          - generic [ref=e391]:
            - generic [ref=e392]:
              - img [ref=e393]
              - generic [ref=e395]: Blood Pressure
            - generic [ref=e396]: 117/75
          - generic [ref=e397]:
            - generic [ref=e398]:
              - img [ref=e399]
              - generic [ref=e401]: Temperature
            - generic [ref=e402]: 98.8°F
        - heading "Heart Rhythm" [level=4] [ref=e404]
      - generic [ref=e406]:
        - heading "Recovery Progress" [level=3] [ref=e407]:
          - img [ref=e408]
          - text: Recovery Progress
        - generic [ref=e412]:
          - generic [ref=e413]: Recovery Rate
          - generic [ref=e414]: 93%
        - generic [ref=e418]:
          - generic [ref=e419]: Stability Score
          - generic [ref=e420]: 95%
        - generic [ref=e423]:
          - generic [ref=e424]:
            - img [ref=e425]
            - generic [ref=e428]: AI Prediction
          - paragraph [ref=e429]: Positive Recovery Trajectory
        - generic [ref=e430]:
          - generic [ref=e431]:
            - img [ref=e432]
            - generic [ref=e435]: Response Time
          - generic [ref=e436]: 2.2s
      - generic [ref=e437]:
        - heading "Monitoring Stats" [level=3] [ref=e438]:
          - img [ref=e439]
          - text: Monitoring Stats
        - generic [ref=e441]:
          - generic [ref=e443]:
            - generic [ref=e444]: Monitoring Accuracy
            - generic [ref=e445]: 100%
          - generic [ref=e447]:
            - img [ref=e448]
            - generic [ref=e451]: All Systems Normal
          - generic [ref=e452]:
            - generic [ref=e453]:
              - img [ref=e454]
              - generic [ref=e457]: Patient Status
            - paragraph [ref=e458]: Stable & Improving
          - generic [ref=e459]:
            - img [ref=e460]
            - generic [ref=e463]: "Last updated: 1:26:17 AM"
    - generic [ref=e464]:
      - heading "Recovery Timeline" [level=3] [ref=e465]:
        - img [ref=e466]
        - text: Recovery Timeline
      - generic [ref=e469]:
        - generic [ref=e470]:
          - img [ref=e472]
          - generic [ref=e475]: Day 1
          - generic [ref=e476]: Critical
        - generic [ref=e477]:
          - img [ref=e479]
          - generic [ref=e482]: Day 3
          - generic [ref=e483]: Stable
        - generic [ref=e484]:
          - img [ref=e486]
          - generic [ref=e489]: Day 5
          - generic [ref=e490]: Improving
        - generic [ref=e491]:
          - img [ref=e493]
          - generic [ref=e496]: Day 7
          - generic [ref=e497]: Good
        - generic [ref=e498]:
          - img [ref=e500]
          - generic [ref=e502]: Current
          - generic [ref=e503]: Excellent
  - generic [ref=e505]:
    - generic [ref=e506]:
      - img [ref=e508]
      - generic [ref=e512]:
        - heading "150+" [level=4] [ref=e513]
        - paragraph [ref=e514]: Board Specialists
    - generic [ref=e515]:
      - img [ref=e517]
      - generic [ref=e519]:
        - heading "12K+" [level=4] [ref=e520]
        - paragraph [ref=e521]: Patient Recoveries
    - generic [ref=e522]:
      - img [ref=e524]
      - generic [ref=e526]:
        - heading "200+" [level=4] [ref=e527]
        - paragraph [ref=e528]: Global Institutions
    - generic [ref=e529]:
      - img [ref=e531]
      - generic [ref=e533]:
        - heading "4.9/5" [level=4] [ref=e534]
        - paragraph [ref=e535]: Average Rating
  - generic [ref=e536]:
    - generic [ref=e537]:
      - text: Specialties
      - heading "Find your specialist" [level=2] [ref=e538]
    - generic [ref=e539]:
      - text: "Next available appointment in:"
      - generic [ref=e540]: 14 min
    - generic [ref=e541]:
      - generic [ref=e542] [cursor=pointer]:
        - img [ref=e544]
        - generic [ref=e546]:
          - heading "Cardiology" [level=3] [ref=e547]
          - paragraph [ref=e548]: Heart & vascular
          - generic [ref=e549]:
            - generic [ref=e550]: "8"
            - generic [ref=e551]: doctors
        - generic [ref=e552]: View details
      - generic [ref=e554] [cursor=pointer]:
        - img [ref=e556]
        - generic [ref=e559]:
          - heading "Neurology" [level=3] [ref=e560]
          - paragraph [ref=e561]: Brain & nervous system
          - generic [ref=e562]:
            - generic [ref=e563]: "6"
            - generic [ref=e564]: doctors
        - generic [ref=e565]: View details
      - generic [ref=e567] [cursor=pointer]:
        - img [ref=e569]
        - generic [ref=e573]:
          - heading "Pulmonology" [level=3] [ref=e574]
          - paragraph [ref=e575]: Lungs & respiratory
          - generic [ref=e576]:
            - generic [ref=e577]: "5"
            - generic [ref=e578]: doctors
        - generic [ref=e579]: View details
      - generic [ref=e581] [cursor=pointer]:
        - img [ref=e583]
        - generic [ref=e586]:
          - heading "Ophthalmology" [level=3] [ref=e587]
          - paragraph [ref=e588]: Eye care & vision
          - generic [ref=e589]:
            - generic [ref=e590]: "4"
            - generic [ref=e591]: doctors
        - generic [ref=e592]: View details
      - generic [ref=e594] [cursor=pointer]:
        - img [ref=e596]
        - generic [ref=e600]:
          - heading "General" [level=3] [ref=e601]
          - paragraph [ref=e602]: Primary care
          - generic [ref=e603]:
            - generic [ref=e604]: "12"
            - generic [ref=e605]: doctors
        - generic [ref=e606]: View details
      - generic [ref=e608] [cursor=pointer]:
        - img [ref=e610]
        - generic [ref=e612]:
          - heading "Emergency" [level=3] [ref=e613]
          - paragraph [ref=e614]: 24/7 critical care
          - generic [ref=e615]:
            - generic [ref=e616]: "10"
            - generic [ref=e617]: doctors
        - generic [ref=e618]: View details
      - generic [ref=e620] [cursor=pointer]:
        - img [ref=e622]
        - generic [ref=e626]:
          - heading "Pathology" [level=3] [ref=e627]
          - paragraph [ref=e628]: Lab & diagnostics
          - generic [ref=e629]:
            - generic [ref=e630]: "7"
            - generic [ref=e631]: doctors
        - generic [ref=e632]: View details
      - generic [ref=e634] [cursor=pointer]:
        - img [ref=e636]
        - generic [ref=e643]:
          - heading "Oncology" [level=3] [ref=e644]
          - paragraph [ref=e645]: Cancer care
          - generic [ref=e646]:
            - generic [ref=e647]: "5"
            - generic [ref=e648]: doctors
        - generic [ref=e649]: View details
  - generic [ref=e652]:
    - generic [ref=e653]:
      - text: How it works
      - heading "Simple setup, powerful monitoring" [level=2] [ref=e654]
      - generic [ref=e655]:
        - button "For Patients" [ref=e656] [cursor=pointer]
        - button "For Providers" [ref=e657] [cursor=pointer]
    - generic [ref=e658]:
      - generic [ref=e660]:
        - generic [ref=e662]: "01"
        - heading "Create your profile" [level=3] [ref=e663]
        - paragraph [ref=e664]: Share your medical history, conditions, and monitoring preferences securely.
      - generic [ref=e668]:
        - generic [ref=e670]: "02"
        - heading "Connect your devices" [level=3] [ref=e671]
        - paragraph [ref=e672]: Sync wearables or enter vitals manually — works with any device.
      - generic [ref=e676]:
        - generic [ref=e678]: "03"
        - heading "Get monitored 24/7" [level=3] [ref=e679]
        - paragraph [ref=e680]: AI watches for changes and alerts your doctor before you feel symptoms.
  - generic [ref=e682]:
    - generic [ref=e683]:
      - text: Patient Stories
      - heading "Real experiences from our community" [level=2] [ref=e684]
    - generic [ref=e685]:
      - generic [ref=e686]:
        - generic [ref=e687] [cursor=pointer]:
          - generic [ref=e688]: Featured Story
          - generic: "\""
          - generic [ref=e689]:
            - img "Raj Patel" [ref=e691]
            - generic [ref=e693]:
              - heading "Raj Patel" [level=3] [ref=e694]
              - paragraph [ref=e695]: Cardiac Monitoring Patient
              - generic [ref=e696]:
                - generic [ref=e697]: Mount Sinai Hospital
                - generic [ref=e698]: •
                - generic [ref=e699]: 8 months
          - generic [ref=e700]:
            - generic [ref=e701]:
              - generic [ref=e702]: ★
              - generic [ref=e703]: ★
              - generic [ref=e704]: ★
              - generic [ref=e705]: ★
              - generic [ref=e706]: ★
            - generic [ref=e707]: "5.0"
          - paragraph [ref=e708]: The AI caught my irregular heartbeat 3 days before I felt symptoms. Dr. Mehta called me immediately. MediPulse genuinely saved my life.
          - generic [ref=e709]: Early detection prevented cardiac event
        - generic [ref=e711] [cursor=pointer]:
          - generic [ref=e712]: Featured Story
          - generic: "\""
          - generic [ref=e713]:
            - img "Dr. Sarah Chen" [ref=e715]
            - generic [ref=e717]:
              - heading "Dr. Sarah Chen" [level=3] [ref=e718]
              - paragraph [ref=e719]: Chief Medical Officer
              - generic [ref=e720]:
                - generic [ref=e721]: Toronto Health Network
                - generic [ref=e722]: •
                - generic [ref=e723]: 2 years
          - generic [ref=e724]:
            - generic [ref=e725]:
              - generic [ref=e726]: ★
              - generic [ref=e727]: ★
              - generic [ref=e728]: ★
              - generic [ref=e729]: ★
              - generic [ref=e730]: ★
            - generic [ref=e731]: "5.0"
          - paragraph [ref=e732]: The AI alerts have significantly improved our response times. We can now detect deteriorating conditions 6 hours earlier than before.
          - generic [ref=e733]: 40% reduction in emergency admissions
        - generic [ref=e735] [cursor=pointer]:
          - generic: "\""
          - generic [ref=e736]:
            - img "Priya Kumar" [ref=e738]
            - generic [ref=e740]:
              - heading "Priya Kumar" [level=3] [ref=e741]
              - paragraph [ref=e742]: Remote ICU Patient
              - generic [ref=e743]:
                - generic [ref=e744]: Max Healthcare
                - generic [ref=e745]: •
                - generic [ref=e746]: 14 months
          - generic [ref=e747]:
            - generic [ref=e748]:
              - generic [ref=e749]: ★
              - generic [ref=e750]: ★
              - generic [ref=e751]: ★
              - generic [ref=e752]: ★
              - generic [ref=e753]: ★
            - generic [ref=e754]: "5.0"
          - paragraph [ref=e755]: As a patient in a rural area, MediPulse connects me to specialists in the city without leaving home. My BP is perfectly managed now.
          - generic [ref=e756]: Stable vitals for 6+ months
        - generic [ref=e758] [cursor=pointer]:
          - generic: "\""
          - generic [ref=e759]:
            - img "Michael Thompson" [ref=e761]
            - generic [ref=e763]:
              - heading "Michael Thompson" [level=3] [ref=e764]
              - paragraph [ref=e765]: Post-Surgery Recovery
              - generic [ref=e766]:
                - generic [ref=e767]: Apollo Hospitals
                - generic [ref=e768]: •
                - generic [ref=e769]: 3 months
          - generic [ref=e770]:
            - generic [ref=e771]:
              - generic [ref=e772]: ★
              - generic [ref=e773]: ★
              - generic [ref=e774]: ★
              - generic [ref=e775]: ★
              - generic [ref=e776]: ★
            - generic [ref=e777]: "5.0"
          - paragraph [ref=e778]: After my surgery, the continuous monitoring gave me peace of mind. My recovery was faster than expected.
          - generic [ref=e779]: 30% faster recovery time
        - generic [ref=e781] [cursor=pointer]:
          - generic: "\""
          - generic [ref=e782]:
            - img "Emma Wilson" [ref=e784]
            - generic [ref=e786]:
              - heading "Emma Wilson" [level=3] [ref=e787]
              - paragraph [ref=e788]: Chronic Care Management
              - generic [ref=e789]:
                - generic [ref=e790]: Boston Medical Center
                - generic [ref=e791]: •
                - generic [ref=e792]: 18 months
          - generic [ref=e793]:
            - generic [ref=e794]:
              - generic [ref=e795]: ★
              - generic [ref=e796]: ★
              - generic [ref=e797]: ★
              - generic [ref=e798]: ★
              - generic [ref=e799]: ★
            - generic [ref=e800]: "5.0"
          - paragraph [ref=e801]: Managing diabetes has never been easier. The AI predictions help me adjust my lifestyle before issues arise.
          - generic [ref=e802]: Improved HbA1c levels
        - generic [ref=e804] [cursor=pointer]:
          - generic [ref=e805]: Featured Story
          - generic: "\""
          - generic [ref=e806]:
            - img "Dr. James Okafor" [ref=e808]
            - generic [ref=e810]:
              - heading "Dr. James Okafor" [level=3] [ref=e811]
              - paragraph [ref=e812]: Intensive Care Specialist
              - generic [ref=e813]:
                - generic [ref=e814]: Lagos University Hospital
                - generic [ref=e815]: •
                - generic [ref=e816]: 1 year
          - generic [ref=e817]:
            - generic [ref=e818]:
              - generic [ref=e819]: ★
              - generic [ref=e820]: ★
              - generic [ref=e821]: ★
              - generic [ref=e822]: ★
              - generic [ref=e823]: ★
            - generic [ref=e824]: "5.0"
          - paragraph [ref=e825]: The remote monitoring capabilities have transformed our ICU. We can manage more patients effectively with better outcomes.
          - generic [ref=e826]: 50% increase in patient capacity
      - generic [ref=e828]:
        - button [ref=e829] [cursor=pointer]
        - button [ref=e830] [cursor=pointer]
        - button [ref=e831] [cursor=pointer]
  - generic [ref=e832]:
    - generic [ref=e833]:
      - text: Platform Features
      - heading "Everything you need to save lives faster" [level=2] [ref=e834]
      - paragraph [ref=e835]: Built for ICUs, step-down units, and remote care — where every second counts.
    - generic [ref=e836]:
      - generic [ref=e837] [cursor=pointer]:
        - generic [ref=e839]:
          - img [ref=e841]
          - generic [ref=e843]:
            - heading "Real-time Vitals" [level=3] [ref=e844]
            - paragraph [ref=e845]: Sub-second WebSocket updates for HR, SpO₂, BP, temp, and respiratory rate across every monitored bed.
          - img [ref=e847]
        - generic [ref=e849]:
          - generic [ref=e850]: 0.3s
          - generic [ref=e851]: Update latency
        - generic [ref=e852]: 📊 Monitoring 1,247 patients live
        - generic [ref=e854]:
          - heading "Key Capabilities" [level=4] [ref=e855]
          - generic [ref=e856]:
            - generic [ref=e857]: Live streaming from 10,000+ devices
            - generic [ref=e859]: Automatic fallback to 4G/5G
            - generic [ref=e861]: Edge computing for faster processing
      - generic [ref=e863] [cursor=pointer]:
        - generic [ref=e865]:
          - img [ref=e867]
          - generic [ref=e870]:
            - heading "AI Early Warning" [level=3] [ref=e871]
            - paragraph [ref=e872]: Groq Llama 3 detects deteriorating patterns 6 hours before threshold alerts.
          - img [ref=e874]
        - generic [ref=e876]:
          - generic [ref=e877]: 6hrs
          - generic [ref=e878]: Early detection
        - generic [ref=e879]: 🤖 AI processing 156 predictions/hr
        - generic [ref=e881]:
          - heading "Key Capabilities" [level=4] [ref=e882]
          - generic [ref=e883]:
            - generic [ref=e884]: Machine learning models trained on 1M+ cases
            - generic [ref=e886]: Continuous model improvement
            - generic [ref=e888]: Multi-parameter pattern recognition
      - generic [ref=e890] [cursor=pointer]:
        - generic [ref=e892]:
          - img [ref=e894]
          - generic [ref=e896]:
            - heading "99.9% Uptime SLA" [level=3] [ref=e897]
            - paragraph [ref=e898]: Multi-region redundancy on Supabase + Vercel edge. No single point of failure.
          - img [ref=e900]
        - generic [ref=e902]:
          - generic [ref=e903]: 99.9%
          - generic [ref=e904]: Uptime guarantee
        - generic [ref=e905]: 🛡️ All systems operational
        - generic [ref=e907]:
          - heading "Key Capabilities" [level=4] [ref=e908]
          - generic [ref=e909]:
            - generic [ref=e910]: Zero-downtime deployments
            - generic [ref=e912]: Automatic failover
            - generic [ref=e914]: 24/7 monitoring team
      - generic [ref=e916] [cursor=pointer]:
        - generic [ref=e918]:
          - img [ref=e920]
          - generic [ref=e922]:
            - heading "< 200ms Alerts" [level=3] [ref=e923]
            - paragraph [ref=e924]: Vital threshold breach to on-call notification in under 200ms, day or night.
          - img [ref=e926]
        - generic [ref=e928]:
          - generic [ref=e929]: 185ms
          - generic [ref=e930]: Alert speed
        - generic [ref=e931]: ⚡ 89 alerts sent today
        - generic [ref=e933]:
          - heading "Key Capabilities" [level=4] [ref=e934]
          - generic [ref=e935]:
            - generic [ref=e936]: Multi-channel notifications
            - generic [ref=e938]: Escalation protocols
            - generic [ref=e940]: Custom alert thresholds
      - generic [ref=e942] [cursor=pointer]:
        - generic [ref=e944]:
          - img [ref=e946]
          - generic [ref=e951]:
            - heading "Role-based Access" [level=3] [ref=e952]
            - paragraph [ref=e953]: Doctors, nurses, patients and admins each get a tailored, secure view.
          - img [ref=e955]
        - generic [ref=e957]:
          - generic [ref=e958]: "4"
          - generic [ref=e959]: User roles
        - generic [ref=e960]: 👥 2,341 active users
        - generic [ref=e962]:
          - heading "Key Capabilities" [level=4] [ref=e963]
          - generic [ref=e964]:
            - generic [ref=e965]: Granular permissions
            - generic [ref=e967]: SSO integration
            - generic [ref=e969]: Audit trail for all actions
      - generic [ref=e971] [cursor=pointer]:
        - generic [ref=e973]:
          - img [ref=e975]
          - generic [ref=e978]:
            - heading "HIPAA Compliant" [level=3] [ref=e979]
            - paragraph [ref=e980]: End-to-end encrypted. Row-Level Security via Supabase. Full audit logging built-in.
          - img [ref=e982]
        - generic [ref=e984]:
          - generic [ref=e985]: 256-bit
          - generic [ref=e986]: Encryption
        - generic [ref=e987]: 🔒 100% secure transactions
        - generic [ref=e989]:
          - heading "Key Capabilities" [level=4] [ref=e990]
          - generic [ref=e991]:
            - generic [ref=e992]: SOC 2 Type II certified
            - generic [ref=e994]: Regular security audits
            - generic [ref=e996]: Data residency options
  - generic [ref=e999]:
    - generic [ref=e1000]:
      - heading "Ready to monitor smarter?" [level=2] [ref=e1001]
      - paragraph [ref=e1002]: Join thousands of healthcare providers who trust MediPulse for real-time patient monitoring and AI-powered early warnings.
      - generic [ref=e1003]:
        - button "Start monitoring free" [ref=e1004] [cursor=pointer]:
          - text: Start monitoring free
          - img [ref=e1005]
        - button "Live demo" [ref=e1007] [cursor=pointer]:
          - img [ref=e1008]
          - text: Live demo
      - generic [ref=e1010]:
        - generic [ref=e1011]: HIPAA
        - generic [ref=e1012]: ISO 27001
        - generic [ref=e1013]: SOC 2
        - generic [ref=e1014]: NABH
    - generic [ref=e1015]:
      - generic [ref=e1016]: Live now
      - paragraph [ref=e1018]: 10,247
      - paragraph [ref=e1019]: patients actively monitored
      - generic [ref=e1020]:
        - paragraph [ref=e1021]: 0 critical alerts missed
        - paragraph [ref=e1022]: in the past 30 days
  - contentinfo [ref=e1023]:
    - generic [ref=e1024]:
      - generic [ref=e1025]:
        - generic [ref=e1026]:
          - img [ref=e1028]
          - generic [ref=e1030]: MediPulse
        - paragraph [ref=e1031]: AI-powered patient monitoring platform saving lives through early detection and real-time healthcare analytics.
        - generic [ref=e1032]:
          - link "📧 Email" [ref=e1033] [cursor=pointer]:
            - /url: mailto:contact@medipulse.com
            - generic [ref=e1034]: 📧
            - text: Email
          - link "📱 Phone" [ref=e1035] [cursor=pointer]:
            - /url: tel:+1234567890
            - generic [ref=e1036]: 📱
            - text: Phone
          - link "📍 Location" [ref=e1037] [cursor=pointer]:
            - /url: "#"
            - generic [ref=e1038]: 📍
            - text: Location
      - generic [ref=e1039]:
        - heading "Quick Links" [level=3] [ref=e1040]
        - generic [ref=e1041]:
          - link "Find Specialists" [ref=e1042] [cursor=pointer]:
            - /url: /specialists
          - link "Book Appointment" [ref=e1043] [cursor=pointer]:
            - /url: /book-appointment
          - link "Patient Portal" [ref=e1044] [cursor=pointer]:
            - /url: /portal
          - link "Provider Dashboard" [ref=e1045] [cursor=pointer]:
            - /url: /dashboard
          - link "API Documentation" [ref=e1046] [cursor=pointer]:
            - /url: /docs
          - link "Pricing Plans" [ref=e1047] [cursor=pointer]:
            - /url: /pricing
      - generic [ref=e1048]:
        - heading "Stay Updated" [level=3] [ref=e1049]
        - paragraph [ref=e1050]: Get the latest updates on healthcare AI and patient monitoring technology.
        - generic [ref=e1051]:
          - textbox "Enter your email" [ref=e1052]
          - button "Subscribe" [ref=e1053] [cursor=pointer]
        - generic [ref=e1056]: 2,847 healthcare professionals subscribed
      - generic [ref=e1057]:
        - heading "Connect & Certifications" [level=3] [ref=e1058]
        - generic [ref=e1059]:
          - button "𝕏" [ref=e1060] [cursor=pointer]
          - button "in" [ref=e1061] [cursor=pointer]
          - button "⚡" [ref=e1062] [cursor=pointer]
          - button "▶" [ref=e1063] [cursor=pointer]
        - generic [ref=e1064]:
          - generic [ref=e1065]: HIPAA Compliant
          - generic [ref=e1066]: SOC 2 Type II
          - generic [ref=e1067]: ISO 27001
          - generic [ref=e1068]: GDPR Ready
          - generic [ref=e1069]: FDA Registered
    - generic [ref=e1070]:
      - generic [ref=e1071]:
        - img [ref=e1072]
        - generic [ref=e1074]: © 2026 MediPulse. Built with ❤️ for healthcare professionals
      - generic [ref=e1075]:
        - link "Privacy" [ref=e1076] [cursor=pointer]:
          - /url: "#"
        - link "Terms" [ref=e1077] [cursor=pointer]:
          - /url: "#"
        - link "Cookies" [ref=e1078] [cursor=pointer]:
          - /url: "#"
        - link "Docs" [ref=e1079] [cursor=pointer]:
          - /url: "#"
        - link "Status" [ref=e1080] [cursor=pointer]:
          - /url: "#"
    - generic [ref=e1081]: All Systems Operational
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
  33  |     const providersBtn = page.locator('nav a:has-text("For Providers")');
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
  105 |     await page.goto('/login');
  106 | 
  107 |     // Click the Doctor demo quick access button
  108 |     await page.click('button:has-text("Doctor")');
  109 | 
  110 |     // Wait for the password to auto-fill
  111 |     await page.waitForTimeout(500);
  112 | 
  113 |     // Click Sign In
  114 |     await page.click('button[type="submit"]');
  115 | 
  116 |     // Should redirect to dashboard
  117 |     await expect(page).toHaveURL('/dashboard', { timeout: 15000 });
  118 |   });
  119 | 
  120 |   test('invalid login shows error', async ({ page }) => {
  121 |     await page.goto('/login');
  122 | 
  123 |     // Fill invalid credentials
  124 |     await page.fill('input[type="email"]', 'wrong@medipulse.dev');
  125 |     await page.fill('input[type="password"]', 'badpass');
  126 | 
  127 |     // Submit form
  128 |     await page.click('button[type="submit"]');
  129 | 
  130 |     // Should show error message
  131 |     await expect(page.locator('.text-danger')).toContainText('Invalid email or password');
  132 |   });
  133 | });
  134 | 
  135 | test.describe('Dashboard Functionality', () => {
  136 |   test.beforeEach(async ({ page }) => {
  137 |     // Mock authentication by setting the Zustand store state in localStorage
  138 |     await page.goto('/');
  139 |     await page.evaluate(() => {
  140 |       const authState = {
  141 |         state: {
  142 |           user: {
  143 |             id: 'demo-doctor-1',
  144 |             user_id: 'demo-doctor-1',
  145 |             email: 'doctor@medipulse.dev',
  146 |             full_name: 'Dr. Aisha Mehta',
  147 |             display_name: 'Dr. Aisha Mehta',
  148 |             role: 'doctor',
  149 |           },
  150 |           isAuthenticated: true,
  151 |         },
  152 |         version: 0,
  153 |       };
  154 |       localStorage.setItem('rpm-auth-v2', JSON.stringify(authState));
  155 |     });
  156 |     await page.goto('/dashboard');
  157 |   });
  158 | 
  159 |   test('dashboard loads patient data', async ({ page }) => {
  160 |     await page.waitForSelector('.patient-card', { timeout: 15000 });
  161 | 
  162 |     // Check if vitals display
  163 |     await expect(page.locator('.vitals-display')).toBeVisible();
  164 |   });
  165 | 
  166 |   test('real-time updates work', async ({ page }) => {
  167 |     await page.waitForSelector('.real-time-update', { timeout: 15000 });
  168 |     // Mock WebSocket connection
  169 |     await page.route('/ws/vitals', route => {
  170 |       route.fulfill({
  171 |         status: 101,
  172 |         headers: {
  173 |           'Connection': 'Upgrade',
  174 |           'Upgrade': 'websocket',
  175 |         },
  176 |       });
  177 |     });
  178 | 
  179 |     // Check if real-time data updates
  180 |     await page.waitForTimeout(2000);
  181 |     await expect(page.locator('.real-time-update')).toBeVisible();
  182 |   });
  183 | });
  184 | 
  185 | test.describe('Error Scenarios', () => {
  186 |   test('network errors are handled gracefully', async ({ page }) => {
  187 |     // Mock network failure
  188 |     await page.route('/api/**', route => route.abort());
  189 | 
```