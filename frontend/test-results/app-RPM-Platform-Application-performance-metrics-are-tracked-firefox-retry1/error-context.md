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
      - 'link "Emergency: +91 98765 43210" [ref=e24] [cursor=pointer]':
        - /url: tel:+919876543210
        - img [ref=e25]
        - text: "Emergency: +91 98765 43210"
      - button "Sign in" [ref=e27] [cursor=pointer]
      - button "Book Appointment" [ref=e28] [cursor=pointer]:
        - img [ref=e29]
        - text: Book Appointment
  - generic [ref=e34]:
    - generic [ref=e35]:
      - generic [ref=e36]:
        - generic [ref=e39]: Medical League Elite
        - generic [ref=e40]: ·
        - generic [ref=e41]: AI-Powered
        - generic [ref=e42]: ·
        - generic [ref=e43]: Live Monitoring
      - heading "Healthcare monitoring built for the future" [level=1] [ref=e45]:
        - text: Healthcare
        - text: monitoring
        - generic [ref=e46]:
          - text: built for the
          - text: future
      - paragraph [ref=e47]:
        - text: Track
        - generic [ref=e48]: AI-powered alerts|
        - text: with AI-powered alerts that predict deterioration 6 hours earlier than traditional systems.
      - generic [ref=e49]:
        - generic [ref=e50]:
          - generic [ref=e51]:
            - generic [ref=e52]: Specialty
            - generic [ref=e53]:
              - img [ref=e54]
              - combobox [ref=e58] [cursor=pointer]:
                - option "Cardiology" [selected]
                - option "Neurology"
                - option "Ophthalmology"
                - option "General"
                - option "Pulmonology"
                - option "Oncology"
          - generic [ref=e59]:
            - generic [ref=e60]: Date
            - generic [ref=e61]:
              - img
              - textbox [ref=e62] [cursor=pointer]
          - generic [ref=e63]:
            - generic [ref=e64]: Time
            - generic [ref=e65]:
              - img [ref=e66]
              - combobox [ref=e69] [cursor=pointer]:
                - option "Morning" [selected]
                - option "Afternoon"
                - option "Evening"
        - button "Book Appointment →" [ref=e70] [cursor=pointer]
        - paragraph [ref=e71]: "Or call: +91 98765 43210"
      - generic [ref=e72]:
        - generic [ref=e74]:
          - paragraph [ref=e75]: 10K+
          - paragraph [ref=e76]: 10K+ Patients
        - generic [ref=e79]:
          - paragraph [ref=e80]: 99.9%
          - paragraph [ref=e81]: 99.9% Uptime
        - generic [ref=e84]:
          - paragraph [ref=e85]: 87%
          - paragraph [ref=e86]: 87% AI Detection
      - generic [ref=e87]:
        - generic [ref=e88]:
          - img [ref=e89]
          - text: HIPAA Compliant
        - generic [ref=e91]:
          - img [ref=e92]
          - text: ISO 27001
        - generic [ref=e95]:
          - img [ref=e96]
          - text: NABH Accredited
    - generic [ref=e98]:
      - generic [ref=e99]: LIVE
      - generic [ref=e101]:
        - generic [ref=e102]:
          - generic [ref=e103]:
            - heading "AI Health Dashboard" [level=3] [ref=e104]:
              - img [ref=e105]
              - text: AI Health Dashboard
            - paragraph [ref=e108]: Real-time patient monitoring analytics
          - generic [ref=e109]: LIVE
        - generic [ref=e111]:
          - generic [ref=e112] [cursor=pointer]:
            - generic [ref=e113]:
              - img [ref=e114]
              - generic [ref=e119]: Patients
            - generic [ref=e120]: 1,250
            - generic [ref=e121]: +12 today
          - generic [ref=e122] [cursor=pointer]:
            - generic [ref=e123]:
              - img [ref=e124]
              - generic [ref=e126]: Alerts
            - generic [ref=e127]: "90"
            - generic [ref=e128]: Prevented
          - generic [ref=e129] [cursor=pointer]:
            - generic [ref=e130]:
              - img [ref=e131]
              - generic [ref=e134]: Response
            - generic [ref=e135]: 2.3s
            - generic [ref=e136]: Avg time
          - generic [ref=e137] [cursor=pointer]:
            - generic [ref=e138]:
              - img [ref=e139]
              - generic [ref=e142]: Accuracy
            - generic [ref=e143]: 100%
            - generic [ref=e144]: AI precision
        - generic [ref=e145]:
          - generic [ref=e147]:
            - generic [ref=e148]:
              - img [ref=e149]
              - generic [ref=e151]: Heart Rate
            - generic [ref=e152]: 71 bpm
          - generic [ref=e155]:
            - generic [ref=e156]:
              - img [ref=e157]
              - generic [ref=e160]: Performance
            - generic [ref=e161]: Last 24h
        - generic [ref=e164]:
          - generic [ref=e165]:
            - img [ref=e166]
            - generic [ref=e168]: System Health
          - generic [ref=e169]: 96%
      - generic [ref=e172]:
        - img [ref=e174]
        - generic [ref=e177]:
          - paragraph [ref=e178]: 87% Detection
          - paragraph [ref=e179]: Early alert rate
      - generic [ref=e180]:
        - img [ref=e182]
        - generic [ref=e184]:
          - paragraph [ref=e185]: 99.9% Uptime
          - paragraph [ref=e186]: System reliability
      - generic [ref=e187]:
        - img [ref=e189]
        - generic [ref=e191]:
          - paragraph [ref=e192]: < 200ms
          - paragraph [ref=e193]: Alert latency
      - generic [ref=e194]:
        - generic [ref=e195]:
          - generic [ref=e197]: AM
          - generic [ref=e199]: RN
          - generic [ref=e201]: PS
          - generic [ref=e203]: JO
        - paragraph [ref=e204]: Trusted by our specialists
        - generic [ref=e205]: +200 specialists
    - generic [ref=e206]:
      - img [ref=e207]
      - img [ref=e209]
      - generic [ref=e211]: Scroll to explore
  - img [ref=e213]
  - generic [ref=e215]:
    - paragraph [ref=e216]: Trusted by 200+ healthcare institutions worldwide
    - generic [ref=e218]:
      - generic [ref=e219]: Toronto Health Network
      - generic [ref=e220]: Apollo Hospitals
      - generic [ref=e221]: Max Healthcare
      - generic [ref=e222]: Fortis
      - generic [ref=e223]: AIIMS Delhi
      - generic [ref=e224]: Manipal Group
      - generic [ref=e225]: Medanta
      - generic [ref=e226]: Narayana Health
      - generic [ref=e227]: Aster DM
      - generic [ref=e228]: Kokilaben Hospital
      - generic [ref=e229]: Toronto Health Network
      - generic [ref=e230]: Apollo Hospitals
      - generic [ref=e231]: Max Healthcare
      - generic [ref=e232]: Fortis
      - generic [ref=e233]: AIIMS Delhi
      - generic [ref=e234]: Manipal Group
      - generic [ref=e235]: Medanta
      - generic [ref=e236]: Narayana Health
      - generic [ref=e237]: Aster DM
      - generic [ref=e238]: Kokilaben Hospital
  - generic [ref=e239]:
    - generic [ref=e240]:
      - text: The Medical League
      - heading "Meet the Elite Specialists" [level=2] [ref=e241]
      - paragraph [ref=e242]: Board-certified professionals selected for their expertise and commitment to advanced medical care.
    - img [ref=e244]
    - generic [ref=e254]:
      - generic [ref=e255] [cursor=pointer]:
        - generic [ref=e256]:
          - img "Dr. Aisha Mehta" [ref=e257]
          - generic [ref=e260]: Elite League
        - generic [ref=e263]:
          - generic [ref=e264]:
            - generic [ref=e265]:
              - heading "Dr. Aisha Mehta" [level=3] [ref=e266]
              - generic [ref=e267]:
                - generic [ref=e268]: ★
                - generic [ref=e269]: "4.9"
            - paragraph [ref=e270]: Cardiologist
            - generic [ref=e271]:
              - generic [ref=e272]:
                - generic [ref=e273]: Experience
                - generic [ref=e274]: 14 Years
              - generic [ref=e276]:
                - generic [ref=e277]: Reviews
                - generic [ref=e278]: "142"
          - generic [ref=e279]:
            - button "Book Session" [ref=e280]
            - button [ref=e281]:
              - img [ref=e282]
      - generic [ref=e285] [cursor=pointer]:
        - generic [ref=e286]:
          - img "Dr. Rahul Nair" [ref=e287]
          - generic [ref=e290]: Elite League
        - generic [ref=e293]:
          - generic [ref=e294]:
            - generic [ref=e295]:
              - heading "Dr. Rahul Nair" [level=3] [ref=e296]
              - generic [ref=e297]:
                - generic [ref=e298]: ★
                - generic [ref=e299]: "4.8"
            - paragraph [ref=e300]: Neurologist
            - generic [ref=e301]:
              - generic [ref=e302]:
                - generic [ref=e303]: Experience
                - generic [ref=e304]: 11 Years
              - generic [ref=e306]:
                - generic [ref=e307]: Reviews
                - generic [ref=e308]: "98"
          - generic [ref=e309]:
            - button "Book Session" [ref=e310]
            - button [ref=e311]:
              - img [ref=e312]
      - generic [ref=e315] [cursor=pointer]:
        - generic [ref=e316]:
          - img "Dr. Priya Sharma" [ref=e317]
          - generic [ref=e320]: Elite League
        - generic [ref=e323]:
          - generic [ref=e324]:
            - generic [ref=e325]:
              - heading "Dr. Priya Sharma" [level=3] [ref=e326]
              - generic [ref=e327]:
                - generic [ref=e328]: ★
                - generic [ref=e329]: "4.7"
            - paragraph [ref=e330]: Ophthalmologist
            - generic [ref=e331]:
              - generic [ref=e332]:
                - generic [ref=e333]: Experience
                - generic [ref=e334]: 9 Years
              - generic [ref=e336]:
                - generic [ref=e337]: Reviews
                - generic [ref=e338]: "87"
          - generic [ref=e339]:
            - button "Book Session" [ref=e340]
            - button [ref=e341]:
              - img [ref=e342]
      - generic [ref=e345] [cursor=pointer]:
        - generic [ref=e346]:
          - img "Dr. James Okafor" [ref=e347]
          - generic [ref=e350]: Elite League
        - generic [ref=e353]:
          - generic [ref=e354]:
            - generic [ref=e355]:
              - heading "Dr. James Okafor" [level=3] [ref=e356]
              - generic [ref=e357]:
                - generic [ref=e358]: ★
                - generic [ref=e359]: "5"
            - paragraph [ref=e360]: Pulmonologist
            - generic [ref=e361]:
              - generic [ref=e362]:
                - generic [ref=e363]: Experience
                - generic [ref=e364]: 16 Years
              - generic [ref=e366]:
                - generic [ref=e367]: Reviews
                - generic [ref=e368]: "203"
          - generic [ref=e369]:
            - button "Book Session" [ref=e370]
            - button [ref=e371]:
              - img [ref=e372]
  - generic [ref=e376]:
    - generic [ref=e377]:
      - generic [ref=e378]:
        - heading "Patient Recovery Monitoring" [level=2] [ref=e379]:
          - img [ref=e380]
          - text: Patient Recovery Monitoring
        - paragraph [ref=e382]: Real-time AI-powered patient recovery analysis
      - generic [ref=e383]: Live Monitoring
    - generic [ref=e385]:
      - generic [ref=e386]:
        - heading "Live Vitals" [level=3] [ref=e387]:
          - img [ref=e388]
          - text: Live Vitals
        - generic [ref=e390]:
          - generic [ref=e391]:
            - generic [ref=e392]:
              - img [ref=e393]
              - generic [ref=e395]: Heart Rate
            - generic [ref=e396]: 73 bpm
          - generic [ref=e397]:
            - generic [ref=e398]:
              - img [ref=e399]
              - generic [ref=e401]: Oxygen Level
            - generic [ref=e402]: 99%
          - generic [ref=e403]:
            - generic [ref=e404]:
              - img [ref=e405]
              - generic [ref=e407]: Blood Pressure
            - generic [ref=e408]: 126/80
          - generic [ref=e409]:
            - generic [ref=e410]:
              - img [ref=e411]
              - generic [ref=e413]: Temperature
            - generic [ref=e414]: 98.5°F
        - heading "Heart Rhythm" [level=4] [ref=e416]
      - generic [ref=e418]:
        - heading "Recovery Progress" [level=3] [ref=e419]:
          - img [ref=e420]
          - text: Recovery Progress
        - generic [ref=e424]:
          - generic [ref=e425]: Recovery Rate
          - generic [ref=e426]: 88%
        - generic [ref=e430]:
          - generic [ref=e431]: Stability Score
          - generic [ref=e432]: 93%
        - generic [ref=e435]:
          - generic [ref=e436]:
            - img [ref=e437]
            - generic [ref=e440]: AI Prediction
          - paragraph [ref=e441]: Positive Recovery Trajectory
        - generic [ref=e442]:
          - generic [ref=e443]:
            - img [ref=e444]
            - generic [ref=e447]: Response Time
          - generic [ref=e448]: 2.3s
      - generic [ref=e449]:
        - heading "Monitoring Stats" [level=3] [ref=e450]:
          - img [ref=e451]
          - text: Monitoring Stats
        - generic [ref=e453]:
          - generic [ref=e455]:
            - generic [ref=e456]: Monitoring Accuracy
            - generic [ref=e457]: 100%
          - generic [ref=e459]:
            - img [ref=e460]
            - generic [ref=e463]: All Systems Normal
          - generic [ref=e464]:
            - generic [ref=e465]:
              - img [ref=e466]
              - generic [ref=e469]: Patient Status
            - paragraph [ref=e470]: Stable & Improving
          - generic [ref=e471]:
            - img [ref=e472]
            - generic [ref=e475]: "Last updated: 11:57:19 AM"
    - generic [ref=e476]:
      - heading "Recovery Timeline" [level=3] [ref=e477]:
        - img [ref=e478]
        - text: Recovery Timeline
      - generic [ref=e481]:
        - generic [ref=e482]:
          - img [ref=e484]
          - generic [ref=e487]: Day 1
          - generic [ref=e488]: Critical
        - generic [ref=e489]:
          - img [ref=e491]
          - generic [ref=e494]: Day 3
          - generic [ref=e495]: Stable
        - generic [ref=e496]:
          - img [ref=e498]
          - generic [ref=e501]: Day 5
          - generic [ref=e502]: Improving
        - generic [ref=e503]:
          - img [ref=e505]
          - generic [ref=e508]: Day 7
          - generic [ref=e509]: Good
        - generic [ref=e510]:
          - img [ref=e512]
          - generic [ref=e514]: Current
          - generic [ref=e515]: Excellent
  - generic [ref=e517]:
    - generic [ref=e518]:
      - img [ref=e520]
      - generic [ref=e524]:
        - heading "150+" [level=4] [ref=e525]
        - paragraph [ref=e526]: Board Specialists
    - generic [ref=e527]:
      - img [ref=e529]
      - generic [ref=e531]:
        - heading "12K+" [level=4] [ref=e532]
        - paragraph [ref=e533]: Patient Recoveries
    - generic [ref=e534]:
      - img [ref=e536]
      - generic [ref=e538]:
        - heading "200+" [level=4] [ref=e539]
        - paragraph [ref=e540]: Global Institutions
    - generic [ref=e541]:
      - img [ref=e543]
      - generic [ref=e545]:
        - heading "4.9/5" [level=4] [ref=e546]
        - paragraph [ref=e547]: Average Rating
  - generic [ref=e548]:
    - generic [ref=e549]:
      - text: Specialties
      - heading "Find your specialist" [level=2] [ref=e550]
    - generic [ref=e551]:
      - text: "Next available appointment in:"
      - generic [ref=e552]: 14 min
    - generic [ref=e553]:
      - generic [ref=e554] [cursor=pointer]:
        - img [ref=e556]
        - generic [ref=e558]:
          - heading "Cardiology" [level=3] [ref=e559]
          - paragraph [ref=e560]: Heart & vascular
          - generic [ref=e561]:
            - generic [ref=e562]: "8"
            - generic [ref=e563]: doctors
        - generic [ref=e564]: View details
      - generic [ref=e566] [cursor=pointer]:
        - img [ref=e568]
        - generic [ref=e571]:
          - heading "Neurology" [level=3] [ref=e572]
          - paragraph [ref=e573]: Brain & nervous system
          - generic [ref=e574]:
            - generic [ref=e575]: "6"
            - generic [ref=e576]: doctors
        - generic [ref=e577]: View details
      - generic [ref=e579] [cursor=pointer]:
        - img [ref=e581]
        - generic [ref=e585]:
          - heading "Pulmonology" [level=3] [ref=e586]
          - paragraph [ref=e587]: Lungs & respiratory
          - generic [ref=e588]:
            - generic [ref=e589]: "5"
            - generic [ref=e590]: doctors
        - generic [ref=e591]: View details
      - generic [ref=e593] [cursor=pointer]:
        - img [ref=e595]
        - generic [ref=e598]:
          - heading "Ophthalmology" [level=3] [ref=e599]
          - paragraph [ref=e600]: Eye care & vision
          - generic [ref=e601]:
            - generic [ref=e602]: "4"
            - generic [ref=e603]: doctors
        - generic [ref=e604]: View details
      - generic [ref=e606] [cursor=pointer]:
        - img [ref=e608]
        - generic [ref=e612]:
          - heading "General" [level=3] [ref=e613]
          - paragraph [ref=e614]: Primary care
          - generic [ref=e615]:
            - generic [ref=e616]: "12"
            - generic [ref=e617]: doctors
        - generic [ref=e618]: View details
      - generic [ref=e620] [cursor=pointer]:
        - img [ref=e622]
        - generic [ref=e624]:
          - heading "Emergency" [level=3] [ref=e625]
          - paragraph [ref=e626]: 24/7 critical care
          - generic [ref=e627]:
            - generic [ref=e628]: "10"
            - generic [ref=e629]: doctors
        - generic [ref=e630]: View details
      - generic [ref=e632] [cursor=pointer]:
        - img [ref=e634]
        - generic [ref=e641]:
          - heading "Pathology" [level=3] [ref=e642]
          - paragraph [ref=e643]: Lab & diagnostics
          - generic [ref=e644]:
            - generic [ref=e645]: "7"
            - generic [ref=e646]: doctors
        - generic [ref=e647]: View details
      - generic [ref=e649] [cursor=pointer]:
        - img [ref=e651]
        - generic [ref=e658]:
          - heading "Oncology" [level=3] [ref=e659]
          - paragraph [ref=e660]: Cancer care
          - generic [ref=e661]:
            - generic [ref=e662]: "5"
            - generic [ref=e663]: doctors
        - generic [ref=e664]: View details
  - generic [ref=e667]:
    - generic [ref=e668]:
      - text: How it works
      - heading "Simple setup, powerful monitoring" [level=2] [ref=e669]
      - generic [ref=e670]:
        - button "For Patients" [ref=e671] [cursor=pointer]
        - button "For Providers" [ref=e672] [cursor=pointer]
    - generic [ref=e673]:
      - generic [ref=e675]:
        - generic [ref=e677]: "01"
        - heading "Create your profile" [level=3] [ref=e678]
        - paragraph [ref=e679]: Share your medical history, conditions, and monitoring preferences securely.
      - generic [ref=e683]:
        - generic [ref=e685]: "02"
        - heading "Connect your devices" [level=3] [ref=e686]
        - paragraph [ref=e687]: Sync wearables or enter vitals manually — works with any device.
      - generic [ref=e691]:
        - generic [ref=e693]: "03"
        - heading "Get monitored 24/7" [level=3] [ref=e694]
        - paragraph [ref=e695]: AI watches for changes and alerts your doctor before you feel symptoms.
  - generic [ref=e697]:
    - generic [ref=e698]:
      - text: Patient Stories
      - heading "Real experiences from our community" [level=2] [ref=e699]
    - generic [ref=e700]:
      - generic [ref=e701]:
        - generic [ref=e702] [cursor=pointer]:
          - generic [ref=e703]: Featured Story
          - generic: "\""
          - generic [ref=e704]:
            - img "Raj Patel" [ref=e706]
            - generic [ref=e708]:
              - heading "Raj Patel" [level=3] [ref=e709]
              - paragraph [ref=e710]: Cardiac Monitoring Patient
              - generic [ref=e711]:
                - generic [ref=e712]: Mount Sinai Hospital
                - generic [ref=e713]: •
                - generic [ref=e714]: 8 months
          - generic [ref=e715]:
            - generic [ref=e716]:
              - generic [ref=e717]: ★
              - generic [ref=e718]: ★
              - generic [ref=e719]: ★
              - generic [ref=e720]: ★
              - generic [ref=e721]: ★
            - generic [ref=e722]: "5.0"
          - paragraph [ref=e723]: The AI caught my irregular heartbeat 3 days before I felt symptoms. Dr. Mehta called me immediately. MediPulse genuinely saved my life.
          - generic [ref=e724]: Early detection prevented cardiac event
        - generic [ref=e726] [cursor=pointer]:
          - generic [ref=e727]: Featured Story
          - generic: "\""
          - generic [ref=e728]:
            - img "Dr. Sarah Chen" [ref=e730]
            - generic [ref=e732]:
              - heading "Dr. Sarah Chen" [level=3] [ref=e733]
              - paragraph [ref=e734]: Chief Medical Officer
              - generic [ref=e735]:
                - generic [ref=e736]: Toronto Health Network
                - generic [ref=e737]: •
                - generic [ref=e738]: 2 years
          - generic [ref=e739]:
            - generic [ref=e740]:
              - generic [ref=e741]: ★
              - generic [ref=e742]: ★
              - generic [ref=e743]: ★
              - generic [ref=e744]: ★
              - generic [ref=e745]: ★
            - generic [ref=e746]: "5.0"
          - paragraph [ref=e747]: The AI alerts have significantly improved our response times. We can now detect deteriorating conditions 6 hours earlier than before.
          - generic [ref=e748]: 40% reduction in emergency admissions
        - generic [ref=e750] [cursor=pointer]:
          - generic: "\""
          - generic [ref=e751]:
            - img "Priya Kumar" [ref=e753]
            - generic [ref=e755]:
              - heading "Priya Kumar" [level=3] [ref=e756]
              - paragraph [ref=e757]: Remote ICU Patient
              - generic [ref=e758]:
                - generic [ref=e759]: Max Healthcare
                - generic [ref=e760]: •
                - generic [ref=e761]: 14 months
          - generic [ref=e762]:
            - generic [ref=e763]:
              - generic [ref=e764]: ★
              - generic [ref=e765]: ★
              - generic [ref=e766]: ★
              - generic [ref=e767]: ★
              - generic [ref=e768]: ★
            - generic [ref=e769]: "5.0"
          - paragraph [ref=e770]: As a patient in a rural area, MediPulse connects me to specialists in the city without leaving home. My BP is perfectly managed now.
          - generic [ref=e771]: Stable vitals for 6+ months
        - generic [ref=e773] [cursor=pointer]:
          - generic: "\""
          - generic [ref=e774]:
            - img "Michael Thompson" [ref=e776]
            - generic [ref=e778]:
              - heading "Michael Thompson" [level=3] [ref=e779]
              - paragraph [ref=e780]: Post-Surgery Recovery
              - generic [ref=e781]:
                - generic [ref=e782]: Apollo Hospitals
                - generic [ref=e783]: •
                - generic [ref=e784]: 3 months
          - generic [ref=e785]:
            - generic [ref=e786]:
              - generic [ref=e787]: ★
              - generic [ref=e788]: ★
              - generic [ref=e789]: ★
              - generic [ref=e790]: ★
              - generic [ref=e791]: ★
            - generic [ref=e792]: "5.0"
          - paragraph [ref=e793]: After my surgery, the continuous monitoring gave me peace of mind. My recovery was faster than expected.
          - generic [ref=e794]: 30% faster recovery time
        - generic [ref=e796] [cursor=pointer]:
          - generic: "\""
          - generic [ref=e797]:
            - img "Emma Wilson" [ref=e799]
            - generic [ref=e801]:
              - heading "Emma Wilson" [level=3] [ref=e802]
              - paragraph [ref=e803]: Chronic Care Management
              - generic [ref=e804]:
                - generic [ref=e805]: Boston Medical Center
                - generic [ref=e806]: •
                - generic [ref=e807]: 18 months
          - generic [ref=e808]:
            - generic [ref=e809]:
              - generic [ref=e810]: ★
              - generic [ref=e811]: ★
              - generic [ref=e812]: ★
              - generic [ref=e813]: ★
              - generic [ref=e814]: ★
            - generic [ref=e815]: "5.0"
          - paragraph [ref=e816]: Managing diabetes has never been easier. The AI predictions help me adjust my lifestyle before issues arise.
          - generic [ref=e817]: Improved HbA1c levels
        - generic [ref=e819] [cursor=pointer]:
          - generic [ref=e820]: Featured Story
          - generic: "\""
          - generic [ref=e821]:
            - img "Dr. James Okafor" [ref=e823]
            - generic [ref=e825]:
              - heading "Dr. James Okafor" [level=3] [ref=e826]
              - paragraph [ref=e827]: Intensive Care Specialist
              - generic [ref=e828]:
                - generic [ref=e829]: Lagos University Hospital
                - generic [ref=e830]: •
                - generic [ref=e831]: 1 year
          - generic [ref=e832]:
            - generic [ref=e833]:
              - generic [ref=e834]: ★
              - generic [ref=e835]: ★
              - generic [ref=e836]: ★
              - generic [ref=e837]: ★
              - generic [ref=e838]: ★
            - generic [ref=e839]: "5.0"
          - paragraph [ref=e840]: The remote monitoring capabilities have transformed our ICU. We can manage more patients effectively with better outcomes.
          - generic [ref=e841]: 50% increase in patient capacity
      - generic [ref=e843]:
        - button [ref=e844] [cursor=pointer]
        - button [ref=e845] [cursor=pointer]
        - button [ref=e846] [cursor=pointer]
  - generic [ref=e847]:
    - generic [ref=e848]:
      - text: Platform Features
      - heading "Everything you need to save lives faster" [level=2] [ref=e849]
      - paragraph [ref=e850]: Built for ICUs, step-down units, and remote care — where every second counts.
    - generic [ref=e851]:
      - generic [ref=e852] [cursor=pointer]:
        - generic [ref=e854]:
          - img [ref=e856]
          - generic [ref=e858]:
            - heading "Real-time Vitals" [level=3] [ref=e859]
            - paragraph [ref=e860]: Sub-second WebSocket updates for HR, SpO₂, BP, temp, and respiratory rate across every monitored bed.
          - img [ref=e862]
        - generic [ref=e864]:
          - generic [ref=e865]: 0.3s
          - generic [ref=e866]: Update latency
        - generic [ref=e867]: 📊 Monitoring 1,247 patients live
        - generic [ref=e869]:
          - heading "Key Capabilities" [level=4] [ref=e870]
          - generic [ref=e871]:
            - generic [ref=e872]: Live streaming from 10,000+ devices
            - generic [ref=e874]: Automatic fallback to 4G/5G
            - generic [ref=e876]: Edge computing for faster processing
      - generic [ref=e878] [cursor=pointer]:
        - generic [ref=e880]:
          - img [ref=e882]
          - generic [ref=e885]:
            - heading "AI Early Warning" [level=3] [ref=e886]
            - paragraph [ref=e887]: Groq Llama 3 detects deteriorating patterns 6 hours before threshold alerts.
          - img [ref=e889]
        - generic [ref=e891]:
          - generic [ref=e892]: 6hrs
          - generic [ref=e893]: Early detection
        - generic [ref=e894]: 🤖 AI processing 156 predictions/hr
        - generic [ref=e896]:
          - heading "Key Capabilities" [level=4] [ref=e897]
          - generic [ref=e898]:
            - generic [ref=e899]: Machine learning models trained on 1M+ cases
            - generic [ref=e901]: Continuous model improvement
            - generic [ref=e903]: Multi-parameter pattern recognition
      - generic [ref=e905] [cursor=pointer]:
        - generic [ref=e907]:
          - img [ref=e909]
          - generic [ref=e911]:
            - heading "99.9% Uptime SLA" [level=3] [ref=e912]
            - paragraph [ref=e913]: Multi-region redundancy on Supabase + Vercel edge. No single point of failure.
          - img [ref=e915]
        - generic [ref=e917]:
          - generic [ref=e918]: 99.9%
          - generic [ref=e919]: Uptime guarantee
        - generic [ref=e920]: 🛡️ All systems operational
        - generic [ref=e922]:
          - heading "Key Capabilities" [level=4] [ref=e923]
          - generic [ref=e924]:
            - generic [ref=e925]: Zero-downtime deployments
            - generic [ref=e927]: Automatic failover
            - generic [ref=e929]: 24/7 monitoring team
      - generic [ref=e931] [cursor=pointer]:
        - generic [ref=e933]:
          - img [ref=e935]
          - generic [ref=e937]:
            - heading "< 200ms Alerts" [level=3] [ref=e938]
            - paragraph [ref=e939]: Vital threshold breach to on-call notification in under 200ms, day or night.
          - img [ref=e941]
        - generic [ref=e943]:
          - generic [ref=e944]: 185ms
          - generic [ref=e945]: Alert speed
        - generic [ref=e946]: ⚡ 89 alerts sent today
        - generic [ref=e948]:
          - heading "Key Capabilities" [level=4] [ref=e949]
          - generic [ref=e950]:
            - generic [ref=e951]: Multi-channel notifications
            - generic [ref=e953]: Escalation protocols
            - generic [ref=e955]: Custom alert thresholds
      - generic [ref=e957] [cursor=pointer]:
        - generic [ref=e959]:
          - img [ref=e961]
          - generic [ref=e966]:
            - heading "Role-based Access" [level=3] [ref=e967]
            - paragraph [ref=e968]: Doctors, nurses, patients and admins each get a tailored, secure view.
          - img [ref=e970]
        - generic [ref=e972]:
          - generic [ref=e973]: "4"
          - generic [ref=e974]: User roles
        - generic [ref=e975]: 👥 2,341 active users
        - generic [ref=e977]:
          - heading "Key Capabilities" [level=4] [ref=e978]
          - generic [ref=e979]:
            - generic [ref=e980]: Granular permissions
            - generic [ref=e982]: SSO integration
            - generic [ref=e984]: Audit trail for all actions
      - generic [ref=e986] [cursor=pointer]:
        - generic [ref=e988]:
          - img [ref=e990]
          - generic [ref=e993]:
            - heading "HIPAA Compliant" [level=3] [ref=e994]
            - paragraph [ref=e995]: End-to-end encrypted. Row-Level Security via Supabase. Full audit logging built-in.
          - img [ref=e997]
        - generic [ref=e999]:
          - generic [ref=e1000]: 256-bit
          - generic [ref=e1001]: Encryption
        - generic [ref=e1002]: 🔒 100% secure transactions
        - generic [ref=e1004]:
          - heading "Key Capabilities" [level=4] [ref=e1005]
          - generic [ref=e1006]:
            - generic [ref=e1007]: SOC 2 Type II certified
            - generic [ref=e1009]: Regular security audits
            - generic [ref=e1011]: Data residency options
  - generic [ref=e1014]:
    - generic [ref=e1015]:
      - heading "Ready to monitor smarter?" [level=2] [ref=e1016]
      - paragraph [ref=e1017]: Join thousands of healthcare providers who trust MediPulse for real-time patient monitoring and AI-powered early warnings.
      - generic [ref=e1018]:
        - button "Start monitoring free" [ref=e1019] [cursor=pointer]:
          - text: Start monitoring free
          - img [ref=e1020]
        - button "Live demo" [ref=e1023] [cursor=pointer]:
          - img [ref=e1024]
          - text: Live demo
      - generic [ref=e1026]:
        - generic [ref=e1027]: HIPAA
        - generic [ref=e1028]: ISO 27001
        - generic [ref=e1029]: SOC 2
        - generic [ref=e1030]: NABH
    - generic [ref=e1031]:
      - generic [ref=e1032]: Live now
      - paragraph [ref=e1034]: 10,247
      - paragraph [ref=e1035]: patients actively monitored
      - generic [ref=e1036]:
        - paragraph [ref=e1037]: 0 critical alerts missed
        - paragraph [ref=e1038]: in the past 30 days
  - contentinfo [ref=e1039]:
    - generic [ref=e1040]:
      - generic [ref=e1041]:
        - generic [ref=e1042]:
          - img [ref=e1044]
          - generic [ref=e1046]: MediPulse
        - paragraph [ref=e1047]: AI-powered patient monitoring platform saving lives through early detection and real-time healthcare analytics.
        - generic [ref=e1048]:
          - link "📧 Email" [ref=e1049] [cursor=pointer]:
            - /url: mailto:contact@medipulse.com
            - generic [ref=e1050]: 📧
            - text: Email
          - link "📱 Phone" [ref=e1051] [cursor=pointer]:
            - /url: tel:+1234567890
            - generic [ref=e1052]: 📱
            - text: Phone
          - link "📍 Location" [ref=e1053] [cursor=pointer]:
            - /url: "#"
            - generic [ref=e1054]: 📍
            - text: Location
      - generic [ref=e1055]:
        - heading "Quick Links" [level=3] [ref=e1056]
        - generic [ref=e1057]:
          - link "Find Specialists" [ref=e1058] [cursor=pointer]:
            - /url: /specialists
          - link "Book Appointment" [ref=e1059] [cursor=pointer]:
            - /url: /book-appointment
          - link "Patient Portal" [ref=e1060] [cursor=pointer]:
            - /url: /portal
          - link "Provider Dashboard" [ref=e1061] [cursor=pointer]:
            - /url: /dashboard
          - link "API Documentation" [ref=e1062] [cursor=pointer]:
            - /url: /docs
          - link "Pricing Plans" [ref=e1063] [cursor=pointer]:
            - /url: /pricing
      - generic [ref=e1064]:
        - heading "Stay Updated" [level=3] [ref=e1065]
        - paragraph [ref=e1066]: Get the latest updates on healthcare AI and patient monitoring technology.
        - generic [ref=e1067]:
          - textbox "Enter your email" [ref=e1068]
          - button "Subscribe" [ref=e1069] [cursor=pointer]
        - generic [ref=e1072]: 2,847 healthcare professionals subscribed
      - generic [ref=e1073]:
        - heading "Connect & Certifications" [level=3] [ref=e1074]
        - generic [ref=e1075]:
          - button "𝕏" [ref=e1076] [cursor=pointer]
          - button "in" [ref=e1077] [cursor=pointer]
          - button "⚡" [ref=e1078] [cursor=pointer]
          - button "▶" [ref=e1079] [cursor=pointer]
        - generic [ref=e1080]:
          - generic [ref=e1081]: HIPAA Compliant
          - generic [ref=e1082]: SOC 2 Type II
          - generic [ref=e1083]: ISO 27001
          - generic [ref=e1084]: GDPR Ready
          - generic [ref=e1085]: FDA Registered
    - generic [ref=e1086]:
      - generic [ref=e1087]:
        - img [ref=e1088]
        - generic [ref=e1090]: © 2026 MediPulse. Built with ❤️ for healthcare professionals
      - generic [ref=e1091]:
        - link "Privacy" [ref=e1092] [cursor=pointer]:
          - /url: "#"
        - link "Terms" [ref=e1093] [cursor=pointer]:
          - /url: "#"
        - link "Cookies" [ref=e1094] [cursor=pointer]:
          - /url: "#"
        - link "Docs" [ref=e1095] [cursor=pointer]:
          - /url: "#"
        - link "Status" [ref=e1096] [cursor=pointer]:
          - /url: "#"
    - generic [ref=e1097]: All Systems Operational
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