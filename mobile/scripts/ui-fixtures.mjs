// All review traffic is intercepted. These fixtures never use a real account or payment.
export async function mockApi(page, role = 'patient') {
  const now = Math.floor(Date.now() / 1000);
  const uid = 'ui-review-' + role;
  const token = [
    'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9',
    Buffer.from(
      JSON.stringify({
        sub: uid,
        user_id: uid,
        iss: 'https://securetoken.google.com/sarvuday-aca5b',
        aud: 'sarvuday-aca5b',
        auth_time: now,
        iat: now,
        exp: now + 3600,
        email: 'review@example.com',
        firebase: { sign_in_provider: 'password' },
      }),
    ).toString('base64url'),
    'review-signature',
  ].join('.');
  const future = new Date(Date.now() + 86400000).toISOString();
  const past = new Date(Date.now() - 86400000).toISOString();
  const profile = {
    name: 'Review member',
    email: 'review@example.com',
    phone_number: '',
    bio: '',
    preferred_languages: ['English'],
    emergency_contact_name: 'Trusted person',
    emergency_contact_phone: '+911234567890',
    emergency_contact_relation: 'Friend',
  };
  const therapist = {
    user_id: 'therapist-1',
    name: 'Asha Mehta',
    specializations: ['Stress', 'Life transitions'],
    session_fee: 1200,
    is_approved: false,
    license_number: 'REVIEW-1',
  };
  const appointments = [
    {
      appointment_id: 'appointment-1',
      status: 'confirmed',
      user: { user_id: 'patient-1', name: 'Review patient' },
      counsellor: therapist,
      session: { session_id: 'session-1', session_scheduled_at: future },
    },
    {
      appointment_id: 'appointment-2',
      status: 'completed',
      user: { user_id: 'patient-1', name: 'Review patient' },
      counsellor: therapist,
      session: { session_id: 'session-2', session_scheduled_at: past },
    },
  ];
  const journal = [
    {
      id: 'journal-1',
      content: 'A small reflection from today.',
      triggers: ['Work'],
      created_at: past,
    },
  ];
  const mood = [{ id: 'mood-1', mood: 3, notes: 'A recorded feeling.', created_at: past }];
  const goals = [
    {
      id: 'goal-1',
      title: 'Make a little room to reflect',
      frequency: 'daily',
      progress_current: 1,
      progress_total: 7,
    },
  ];
  const sleep = [{ id: 'sleep-1', date: past.slice(0, 10), duration_hours: 7, quality: 'Restful' }];
  const medications = [
    {
      id: 'medication-1',
      name: 'Recorded medication',
      dosage: 'From existing plan',
      schedule: 'Recorded schedule',
      is_taken: false,
    },
  ];
  const posts = [
    {
      id: 'post-1',
      content: 'I made a little time for myself today.',
      is_anonymous: true,
      created_at: past,
      hugs: 4,
      relates: 2,
    },
    {
      id: 'post-2',
      content: 'Sensitive story fixture',
      is_anonymous: true,
      has_trigger_warning: true,
      created_at: past,
      hugs: 0,
      relates: 0,
    },
  ];
  const notifications = [
    {
      id: 'notification-1',
      title: 'Your session',
      message: 'An appointment update.',
      is_read: false,
      created_at: past,
    },
  ];
  const messages = Array.from({ length: 35 }, (_, index) => ({
    message_id: 'message-' + index,
    sender_id: index % 2 ? uid : 'therapist-1',
    content: 'Conversation fixture ' + index,
    created_at: past,
  }));
  const aiMessages = [{ role: 'assistant', content: 'A space for your reflection.' }];
  const reviews = [
    {
      id: 'review-1',
      author: 'Review member',
      rating: 4,
      content: 'Example of a saved review.',
      created_at: past,
    },
  ];
  const moderation = [
    { id: 'incident-1', user: { name: 'Review member' }, content: 'Example reported content.' },
  ];
  const controls = { saves: [], unknown: [], fail: null, delay: 0, longList: false, profile };
  const cors = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,PUT,DELETE,OPTIONS',
  };
  await page.routeWebSocket(/wss?:\/\/(?!localhost|127\.0\.0\.1).*\/chat\//, (socket) => {
    socket.onMessage(() => {});
  });
  await page.route('**/*', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') return route.continue();
    const pathname = url.pathname;
    const method = request.method();
    if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    if (controls.delay) await new Promise((done) => setTimeout(done, controls.delay));
    if (controls.fail && pathname.includes(controls.fail))
      return route.fulfill({
        status: 503,
        json: { detail: 'Temporarily unavailable. Please try again.' },
        headers: cors,
      });
    let body = {};
    if (method !== 'GET' && method !== 'HEAD') {
      if ((request.headers()['content-type'] || '').includes('application/json'))
        body = request.postDataJSON() || {};
      else {
        const text = request.postData() || '';
        for (const match of text.matchAll(/name="([^"]+)"\r\n\r\n([^]*?)(?=\r\n--)/g))
          body[match[1]] = match[2];
      }
      controls.saves.push({ pathname, method, body });
    }
    let data;
    if (url.hostname.includes('identitytoolkit'))
      data = pathname.includes('lookup')
        ? {
            users: [
              {
                localId: uid,
                email: profile.email,
                emailVerified: true,
                providerUserInfo: [{ providerId: 'password', email: profile.email }],
              },
            ],
          }
        : {
            localId: uid,
            email: profile.email,
            idToken: token,
            refreshToken: 'review-refresh',
            expiresIn: '3600',
            registered: true,
          };
    else if (pathname.includes('/auth/firebase-login'))
      data = {
        access_token: 'ui-review-token',
        user_id: uid,
        user_type:
          role === 'patient' ? 'normal_user' : role === 'therapist' ? 'counsellor' : 'admin',
      };
    else if (pathname.endsWith('/dashboard/profile')) {
      if (method === 'PATCH') Object.assign(profile, body);
      data = method === 'PATCH' ? { message: 'Updated', user: profile } : profile;
    } else if (pathname.endsWith('/user/dashboard'))
      data = { user: profile, total_sessions: 2, upcoming_sessions: [appointments[0].session] };
    else if (pathname.endsWith('/counsellor/dashboard'))
      data = { upcoming_appointments: 1, total_sessions: 2, average_rating: 4.5 };
    else if (pathname.endsWith('/admin/dashboard'))
      data = { total_active_users: 2, active_therapists: 1, total_revenue: 1200 };
    else if (pathname.endsWith('/content/counsellors'))
      data = {
        counsellors: controls.longList
          ? Array.from({ length: 100 }, (_, index) => ({
              ...therapist,
              user_id: 'therapist-' + index,
              name: 'Therapist ' + index,
            }))
          : [
              therapist,
              {
                ...therapist,
                user_id: 'therapist-2',
                name: 'Rohan Shah',
                specializations: ['Relationships'],
              },
            ],
      };
    else if (/\/content\/counsellors\/[^/]+\/reviews$/.test(pathname)) {
      if (method === 'POST')
        reviews.unshift({ ...body, id: 'review-2', author: profile.name, created_at: future });
      data = method === 'POST' ? { id: 'review-2' } : reviews;
    } else if (/\/content\/counsellors\/[^/]+$/.test(pathname)) data = therapist;
    else if (pathname.endsWith('/appointments/slots'))
      data = {
        slots: [
          {
            availability_slot_id: 'slot-1',
            start_time: future,
            end_time: new Date(Date.parse(future) + 3600000).toISOString(),
          },
        ],
      };
    else if (pathname.includes('/appointments/cancel/')) {
      appointments[0].status = 'cancelled';
      data = { message: 'Cancelled' };
    } else if (pathname.endsWith('/appointments')) data = { appointments };
    else if (pathname.endsWith('/chat/rooms'))
      data = {
        rooms: [
          {
            room_id: 'room-1',
            other_user_name: therapist.name,
            other_user_type: 'counsellor',
            last_message: 'See you at our next session.',
            unread_count: 1,
            last_message_time: past,
          },
        ],
      };
    else if (/\/chat\/rooms\/[^/]+\/messages$/.test(pathname)) {
      if (method === 'POST')
        messages.push({
          message_id: 'message-new',
          sender_id: uid,
          content: body.content,
          created_at: future,
        });
      data = method === 'POST' ? { message_id: 'message-new' } : { messages };
    } else if (pathname.endsWith('/ai/sessions')) data = [{ session_id: 'ai-session-1' }];
    else if (pathname.endsWith('/ai/chat') && method === 'POST') {
      aiMessages.push(
        { role: 'user', content: body.message },
        { role: 'assistant', content: 'Example companion reply.' },
      );
      data = { session_id: 'ai-session-1' };
    } else if (pathname.includes('/ai/chat/')) data = aiMessages;
    else if (pathname.endsWith('/ai-insights/summary'))
      data = {
        overall_mood: 'An example summary of saved records.',
        recommendations: ['An example reflection prompt.'],
      };
    else if (pathname.endsWith('/ai-insights/crisis-alert')) data = { message: 'Saved' };
    else if (
      pathname.endsWith('/community/feed') ||
      /\/community\/groups\/[^/]+\/feed$/.test(pathname)
    )
      data = posts;
    else if (pathname.endsWith('/community/groups'))
      data = [
        {
          id: 'group-1',
          name: 'Everyday wellbeing',
          description: 'A place for shared experiences.',
        },
      ];
    else if (pathname.endsWith('/community/posts')) {
      posts.unshift({ ...body, id: 'post-new', created_at: future, hugs: 0, relates: 0 });
      data = posts[0];
    } else if (/\/community\/posts\/[^/]+\/interact$/.test(pathname)) {
      const post = posts.find((item) => pathname.includes(item.id));
      if (post) post[body.action === 'hug' ? 'hugs' : 'relates']++;
      data = { message: 'Saved' };
    } else if (pathname.endsWith('/user/tracking/mood/history')) data = mood;
    else if (pathname.endsWith('/user/tracking/mood')) {
      mood.unshift({ id: 'mood-new', mood: body.moodIndex, created_at: future, notes: body.notes });
      data = { id: 'mood-new' };
    } else if (pathname.endsWith('/user/tracking/journal')) {
      if (method === 'POST')
        journal.unshift({
          id: 'journal-new',
          content: body.text,
          created_at: future,
          triggers: [],
        });
      data = method === 'POST' ? { id: 'journal-new' } : journal;
    } else if (pathname.endsWith('/user/tracking/sleep')) {
      if (method === 'POST') sleep.unshift({ ...body, id: 'sleep-new', date: future.slice(0, 10) });
      data = method === 'POST' ? { id: 'sleep-new' } : sleep;
    } else if (pathname.endsWith('/user/tracking/goals')) {
      if (method === 'POST')
        goals.unshift({ ...body, id: 'goal-new', frequency: 'daily', progress_current: 0 });
      data = method === 'POST' ? { id: 'goal-new' } : goals;
    } else if (/\/user\/tracking\/goals\/[^/]+\/increment$/.test(pathname)) {
      const goal = goals.find((item) => pathname.includes(item.id));
      if (goal) goal.progress_current++;
      data = goal;
    } else if (pathname.endsWith('/user/tracking/medications')) {
      if (method === 'POST') medications.push({ ...body, id: 'medication-new', is_taken: false });
      data = method === 'POST' ? { id: 'medication-new' } : medications;
    } else if (/\/user\/tracking\/medications\/[^/]+\/toggle$/.test(pathname)) {
      const medication = medications.find((item) => pathname.includes(item.id));
      if (medication) medication.is_taken = !medication.is_taken;
      data = medication;
    } else if (pathname.endsWith('/user/tracking/correlation'))
      data = {
        insight: 'Paired records from your journal.',
        data_points: [{ date: past.slice(0, 10), sleep: 7, mood: 3 }],
      };
    else if (pathname.endsWith('/user/tracking/biofeedback'))
      data = { heart_rate: null, hrv: null, daily_steps: null, measured_at: null };
    else if (pathname.endsWith('/notifications/')) data = notifications;
    else if (/\/notifications\/[^/]+\/read$/.test(pathname)) {
      notifications[0].is_read = true;
      data = notifications[0];
    } else if (pathname.endsWith('/payments/wallet')) data = { balance: 0 };
    else if (pathname.endsWith('/payments/history'))
      data = [
        {
          payment_id: 'payment-1',
          currency: 'INR',
          amount: 1200,
          status: 'completed',
          transaction_date: past,
        },
      ];
    else if (pathname.endsWith('/counsellor/payments'))
      data = {
        total_amount: 1000,
        payments: [
          { payment_id: 'payment-1', currency: 'INR', net_payout_amount: 1000, status: 'paid' },
        ],
      };
    else if (pathname.endsWith('/admin/users'))
      data = { users: [{ user_id: 'patient-1', name: 'Review patient' }] };
    else if (pathname.endsWith('/admin/counsellors')) data = { counsellors: [therapist] };
    else if (/\/admin\/counsellors\/(approve|disapprove)\//.test(pathname)) {
      therapist.is_approved = pathname.includes('/approve/');
      data = { message: 'Saved' };
    } else if (pathname.endsWith('/admin/moderation/queue')) data = moderation;
    else if (/\/admin\/moderation\/[^/]+\/action$/.test(pathname)) {
      moderation.length = 0;
      data = { message: 'Saved' };
    } else if (pathname.endsWith('/admin/moderation/crisis-logs'))
      data = [
        {
          id: 'request-1',
          user_id: 'patient-1',
          risk_level: 'manual',
          is_resolved: false,
          created_at: past,
        },
      ];
    else if (/\/assessments\/(phq9|bdi|hdrs)$/.test(pathname))
      data = {
        title: 'Review questionnaire',
        questions: [1, 2, 3].map((id) => ({
          id,
          question: 'Example questionnaire item ' + id,
          questionType: 'single',
          options: [
            { text: 'Example answer zero', score: 0 },
            { text: 'Example answer one', score: 1 },
          ],
        })),
      };
    else if (pathname.includes('/assessments/score/'))
      data = { result: 'Example saved result', final_score: 3, max_score: 3 };
    else if (pathname.endsWith('/exercises/'))
      data = [
        {
          id: 'exercise-1',
          title: 'An example exercise',
          description: 'A published exercise from the care library.',
        },
      ];
    else if (pathname.includes('/exercises/'))
      data = {
        id: 'exercise-1',
        title: 'An example exercise',
        description: 'A published exercise from the care library.',
        instructions: ['Example instruction one.', 'Example instruction two.'],
      };
    else {
      controls.unknown.push(method + ' ' + pathname);
      return route.fulfill({
        status: 501,
        json: { detail: 'No review fixture for this request.' },
        headers: cors,
      });
    }
    return route.fulfill({ status: 200, json: data ?? {}, headers: cors });
  });
  return controls;
}
