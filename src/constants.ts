export type Category = 'identification' | 'true-false' | 'simulation';

export interface Question {
  id: string;
  category: Category;
  text: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  simulationData?: {
    sender: string;
    senderEmail: string;
    subject: string;
    body: string;
    timestamp: string;
    linkText?: string;
    linkUrl?: string;
    actualUrl?: string;
    attachments?: { name: string; size: string }[];
  };
}

export interface ExamState {
  currentStep: 'landing' | 'exam' | 'results';
  currentQuestionIndex: number;
  answers: Record<string, string>;
  timeLeft: number;
  isFinished: boolean;
}

export const ASSESSMENT_QUESTIONS: Question[] = [
  // Category 1: Identification (5 items)
  {
    id: 's2-id-1',
    category: 'identification',
    text: 'Identify the psychological trigger: "Your account will be suspended in 30 minutes if you do not update your credentials immediately."',
    options: ['Urgency and Fear', 'Curiosity', 'Trust and Authority', 'Reward'],
    correctAnswer: 'Urgency and Fear',
    explanation: 'Phishers use urgency to force quick decisions and fear of loss (account suspension) to bypass critical thinking.'
  },
  {
    id: 's2-id-2',
    category: 'identification',
    text: 'Identify this phishing type: A highly personalized attack targeting a specific individual or department using researched data.',
    options: ['Mass Phishing', 'Spear Phishing', 'Smishing', 'Vishing'],
    correctAnswer: 'Spear Phishing',
    explanation: 'Spear phishing is researched and targeted, making it more convincing than mass phishing campaigns.'
  },
  {
    id: 's2-id-3',
    category: 'identification',
    text: 'Identify the step in the Phishing Process where the attacker delivers the malicious link or attachment to the victim.',
    options: ['Targeting', 'Hook', 'Engagement', 'Compromise'],
    correctAnswer: 'Hook',
    explanation: 'The Phishing Process: Targeting -> Hook (Delivery) -> Engagement (Click) -> Compromise -> Impact.'
  },
  {
    id: 's2-id-4',
    category: 'identification',
    text: 'Identify the red flag: An email from "IT Support" sent from a public domain like @gmail.com or @outlook.com.',
    options: ['Generic Greeting', 'Suspicious Sender Address', 'Urgent Language', 'Lookalike Domain'],
    correctAnswer: 'Suspicious Sender Address',
    explanation: 'Official corporate communication will always come from a verified corporate domain, never a public email service.'
  },
  {
    id: 's2-id-5',
    category: 'identification',
    text: 'Identify the phishing type: An attack targeting high-level executives (CEOs, CFOs) to authorize large wire transfers.',
    options: ['Whaling', 'Clone Phishing', 'Vishing', 'Smishing'],
    correctAnswer: 'Whaling',
    explanation: 'Whaling specifically targets "big fish" or high-value targets within an organization.'
  },

  // Category 2: True or False (5 items)
  {
    id: 's2-tf-1',
    category: 'true-false',
    text: 'Social engineering is the practice of manipulating people into giving up confidential information.',
    options: ['True', 'False'],
    correctAnswer: 'True',
    explanation: 'Social engineering hacks the human, not the machine, by exploiting psychological vulnerabilities.'
  },
  {
    id: 's2-tf-2',
    category: 'true-false',
    text: 'If you receive a suspicious email from your manager, you should reply to that email to verify if it is real.',
    options: ['True', 'False'],
    correctAnswer: 'False',
    explanation: 'Never verify through the same channel. Use a separate, trusted channel like a direct call or official chat.'
  },
  {
    id: 's2-tf-3',
    category: 'true-false',
    text: 'Modern phishing attacks can perfectly mimic the branding and tone of legitimate companies.',
    options: ['True', 'False'],
    correctAnswer: 'True',
    explanation: 'Attackers use sophisticated templates and AI to create highly convincing imitations of real brands.'
  },
  {
    id: 's2-tf-4',
    category: 'true-false',
    text: 'Smishing is a form of phishing that occurs specifically through phone calls.',
    options: ['True', 'False'],
    correctAnswer: 'False',
    explanation: 'Smishing is phishing via SMS/Text messages. Phishing via phone calls is called Vishing.'
  },
  {
    id: 's2-tf-5',
    category: 'true-false',
    text: 'The "Golden Rule" of phishing awareness is: If it feels off—it probably is.',
    options: ['True', 'False'],
    correctAnswer: 'True',
    explanation: 'Trust your intuition. If a message creates unexpected urgency or feels inconsistent, treat it as a threat.'
  },

  // Category 3: Simulation (5 items)
  {
    id: 's2-sim-1',
    category: 'simulation',
    text: 'Classify this "Urgent Payroll" notification.',
    options: ['Phishing', 'Legitimate'],
    correctAnswer: 'Phishing',
    simulationData: {
      sender: 'HR Payroll Dept',
      senderEmail: 'payroll-update@hr-portal-internal.net',
      subject: 'URGENT: Action Required for your next Direct Deposit',
      body: 'We encountered an error with your banking details. Please log in to the portal immediately to prevent a delay in your next paycheck.',
      linkText: 'https://hr-portal.phishguard-corp.com/login',
      linkUrl: 'https://hr-portal.phishguard-corp.com/login',
      actualUrl: 'http://hr-portal-internal.net/login/auth',
      timestamp: 'Today, 09:00 AM'
    },
    explanation: 'This uses a lookalike domain (.net instead of .com) and creates high urgency around your pay—a classic phishing tactic.'
  },
  {
    id: 's2-sim-2',
    category: 'simulation',
    text: 'Classify this "IT Maintenance" announcement.',
    options: ['Phishing', 'Legitimate'],
    correctAnswer: 'Legitimate',
    simulationData: {
      sender: 'IT Operations',
      senderEmail: 'it-ops@phishguard-corp.com',
      subject: 'Scheduled VPN Maintenance - Sunday 2AM',
      body: 'Hi Team, we will be performing routine maintenance on our VPN servers this Sunday. Access may be intermittent for 2 hours. No action is required from your side.\n\nYou can view the maintenance schedule on the IT portal.',
      linkText: 'View IT Maintenance Schedule',
      linkUrl: 'https://it.phishguard-corp.com/maintenance',
      actualUrl: 'https://it.phishguard-corp.com/maintenance',
      timestamp: 'Yesterday, 04:30 PM'
    },
    explanation: 'This is a routine notification from a verified internal domain with no suspicious links or urgent demands.'
  },
  {
    id: 's2-sim-3',
    category: 'simulation',
    text: 'Classify this "CEO" request for a confidential task.',
    options: ['Phishing', 'Legitimate'],
    correctAnswer: 'Phishing',
    simulationData: {
      sender: 'Office of the CEO',
      senderEmail: 'ceo.office.desk@gmail.com',
      subject: 'Confidential Task - Quick Favor',
      body: 'I am in a back-to-back meeting. Can you send me your personal cell number? I need you to help me with a confidential purchase of gift cards for a client.',
      timestamp: 'Today, 11:15 AM'
    },
    explanation: 'A CEO using a Gmail account and asking for gift cards is a major red flag for Whaling/CEO Fraud.'
  },
  {
    id: 's2-sim-4',
    category: 'simulation',
    text: 'Classify this "Security Alert" about an unknown login.',
    options: ['Phishing', 'Legitimate'],
    correctAnswer: 'Legitimate',
    simulationData: {
      sender: 'Security Operations Center',
      senderEmail: 'soc@phishguard-corp.com',
      subject: 'Security Alert: New Login from Unknown Device',
      body: 'A new login was detected for your account from a Chrome browser on a Linux device in Frankfurt, Germany. If this was not you, please secure your account via the official SSO portal.',
      linkText: 'Secure My Account',
      linkUrl: 'https://sso.phishguard-corp.com/security',
      actualUrl: 'https://sso.phishguard-corp.com/security',
      timestamp: 'Today, 02:00 PM'
    },
    explanation: 'This is a standard security alert that directs you to an "official portal" rather than providing a direct, suspicious link.'
  },
  {
    id: 's2-sim-5',
    category: 'simulation',
    text: 'Classify this "IT Support" request to run a security patch.',
    options: ['Phishing', 'Legitimate'],
    correctAnswer: 'Phishing',
    simulationData: {
      sender: 'IT Security Desk',
      senderEmail: 'security@it-phishguard-corp.com',
      subject: 'Action Required: Critical Security Patch',
      body: 'A critical vulnerability has been found. Please download and run the attached "security_patch.exe" immediately to protect your workstation.',
      timestamp: 'Today, 03:45 PM',
      attachments: [{ name: 'security_patch.exe', size: '2.4 MB' }]
    },
    explanation: 'IT will never ask you to run an executable (.exe) file sent via email. This is a malware delivery attempt.'
  }
];
