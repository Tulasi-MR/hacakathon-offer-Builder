import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  LayoutDashboard, FileText, Users, Send, CheckCircle, 
  PlusCircle, Briefcase, FileDown, Mail, ArrowRight, Sparkles
} from 'lucide-react';

// Generates professional initials
const getInitials = (name) => {
  if (!name) return 'HR';
  return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
};

const Sidebar = () => {
  const location = useLocation();
  const navItems = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    { name: 'Templates', path: '/templates', icon: <FileText size={20} /> },
    { name: 'Candidates', path: '/candidates', icon: <Users size={20} /> },
    { name: 'Offers', path: '/offers', icon: <Mail size={20} /> },
  ];

  return (
    <div className="w-72 glass-panel m-4 rounded-3xl min-h-[95vh] p-6 flex flex-col relative overflow-hidden z-10">
      <div className="flex items-center gap-4 mb-12 mt-4">
        <div className="p-3 bg-gradient-to-tr from-pink-500 via-purple-500 to-indigo-500 rounded-2xl shadow-lg">
          <Briefcase size={26} className="text-white" />
        </div>
        <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-purple-600">
          OfferGen
        </h1>
      </div>

      <nav className="flex flex-col gap-3">
        {navItems.map((item) => (
          <Link
            key={item.name}
            to={item.path}
            className={`flex items-center gap-4 px-5 py-4 rounded-2xl font-bold transition-all duration-300 ${
              location.pathname === item.path || (location.pathname.startsWith(item.path + '/') && item.path !== '/')
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg transform scale-105'
                : 'hover:bg-white/50 text-slate-600 hover:text-purple-600'
            }`}
          >
            {item.icon}
            <span>{item.name}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
};

const Dashboard = () => {
  const stats = [
    { title: 'Offers Drafted', count: 12, icon: <FileText size={28} />, bg: 'bg-gradient-to-br from-orange-400 to-pink-500' },
    { title: 'Sent to Candidates', count: 8, icon: <Send size={28} />, bg: 'bg-gradient-to-br from-blue-400 to-indigo-500' },
    { title: 'Offers Accepted', count: 4, icon: <CheckCircle size={28} />, bg: 'bg-gradient-to-br from-emerald-400 to-teal-500' },
  ];

  return (
    <div className="animate-slide-up p-4">
      <div className="w-full glass-panel rounded-3xl mb-10 p-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-10 opacity-20">
           <Sparkles size={150} className="text-pink-500" />
        </div>
        <h2 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 mb-4">
          Welcome to the Future of HR.
        </h2>
        <p className="text-slate-600 text-xl font-medium max-w-2xl">Create, manage, and deploy beautiful official documents with a splash of color.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {stats.map((stat, idx) => (
          <div key={idx} className={`${stat.bg} p-8 rounded-3xl shadow-xl text-white transform transition-all hover:-translate-y-2 hover:shadow-2xl`}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold opacity-90">{stat.title}</h3>
              <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm">{stat.icon}</div>
            </div>
            <p className="text-6xl font-black">{stat.count}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

const TemplateList = () => {
  const [templates, setTemplates] = useState([]);
  const navigate = useNavigate();
  useEffect(() => { axios.get('http://localhost:5000/api/templates').then(res => setTemplates(res.data)).catch(console.error); }, []);

  return (
    <div className="animate-slide-up p-4">
      <div className="flex justify-between items-center mb-10 glass-panel p-6 rounded-3xl">
        <h2 className="text-3xl font-black text-purple-700">Document Templates</h2>
        <button onClick={() => navigate('/templates/new')} className="bg-gradient-to-r from-pink-500 to-orange-400 hover:from-pink-600 hover:to-orange-500 text-white px-8 py-3 rounded-full font-bold shadow-lg transform hover:scale-105 transition-all flex items-center gap-2">
          <PlusCircle size={20} /> Create Colorful Template
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {templates.map((tpl) => (
          <div key={tpl.id} className="glass-panel rounded-3xl p-8 transform hover:-translate-y-2 transition-all cursor-pointer group">
            <div className="w-16 h-16 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-2xl flex items-center justify-center mb-6 text-white shadow-lg">
              <FileText size={32} />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">{tpl.name}</h3>
            <p className="text-sm font-bold text-purple-500 flex items-center gap-2 mt-4">
              Edit Template <ArrowRight size={16} className="group-hover:translate-x-2 transition-transform"/>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

const TemplateBuilder = () => {
  const [templateName, setTemplateName] = useState('');
  const [content, setContent] = useState('');
  const navigate = useNavigate();

  const insertPlaceholder = (placeholder) => setContent(prev => prev + ` {{${placeholder}}} `);
  const handleSave = async () => {
    await axios.post('http://localhost:5000/api/templates', { name: templateName, body_html: content });
    navigate('/templates');
  };

  return (
    <div className="animate-slide-up p-4 max-w-5xl mx-auto">
      <div className="glass-panel rounded-3xl p-10">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">Template Builder</h2>
          <button onClick={handleSave} className="bg-gradient-to-r from-emerald-400 to-teal-500 text-white px-8 py-3 rounded-full font-bold shadow-lg hover:scale-105 transition-all">Save Template</button>
        </div>
        
        <input type="text" placeholder="Template Name" className="w-full px-6 py-4 mb-6 rounded-2xl bg-white/50 border-2 border-purple-200 focus:border-purple-500 outline-none font-bold text-xl text-slate-700" value={templateName} onChange={e => setTemplateName(e.target.value)} />
        
        <div className="flex gap-3 mb-6">
          {['name', 'salary', 'designation', 'doj'].map(tag => (
            <button key={tag} onClick={() => insertPlaceholder(tag)} className="px-5 py-2 bg-gradient-to-r from-indigo-100 to-purple-100 text-purple-700 font-bold rounded-xl hover:shadow-md transition-all">
              + {`{{${tag}}}`}
            </button>
          ))}
        </div>
        <textarea className="w-full h-96 p-6 rounded-2xl bg-white/70 border-2 border-purple-200 focus:border-purple-500 outline-none resize-none font-medium text-slate-700 text-lg" value={content} onChange={e => setContent(e.target.value)} placeholder="Type your colorful letter here..."></textarea>
      </div>
    </div>
  );
};

const Candidates = () => {
  const [candidates, setCandidates] = useState([]);
  const navigate = useNavigate();
  useEffect(() => { axios.get('http://localhost:5000/api/candidates').then(res => setCandidates(res.data)); }, []);

  return (
    <div className="animate-slide-up p-4">
      <div className="flex justify-between items-center mb-10 glass-panel p-6 rounded-3xl">
        <h2 className="text-3xl font-black text-pink-600">Candidate Directory</h2>
        <button onClick={() => navigate('/candidates/new')} className="bg-gradient-to-r from-blue-500 to-cyan-400 text-white px-8 py-3 rounded-full font-bold shadow-lg transform hover:scale-105 transition-all flex items-center gap-2">
          <PlusCircle size={20} /> Add Candidate
        </button>
      </div>

      <div className="glass-panel rounded-3xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white/40 text-slate-700 uppercase tracking-wider text-sm font-black">
              <th className="p-6">Candidate</th>
              <th className="p-6">Contact</th>
              <th className="p-6">Applied Role</th>
              <th className="p-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {candidates.map((cand) => (
              <tr key={cand.id} className="border-b border-white/20 hover:bg-white/30 transition-colors">
                <td className="p-6 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-400 to-orange-400 flex items-center justify-center text-white font-black shadow-md text-lg">
                    {getInitials(cand.full_name)}
                  </div>
                  <span className="font-bold text-xl text-slate-800">{cand.full_name}</span>
                </td>
                <td className="p-6 font-bold text-slate-600">{cand.email}</td>
                <td className="p-6 font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-indigo-600">{cand.designation}</td>
                <td className="p-6 text-right">
                  <button onClick={() => navigate('/offers/new', { state: { candidate: cand } })} className="bg-white text-purple-600 px-6 py-2 rounded-full font-bold shadow-sm hover:shadow-md hover:bg-purple-50 transition-all border border-purple-100">
                    Generate Offer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const CandidateForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({});
  const handleSubmit = async (e) => {
    e.preventDefault();
    await axios.post('http://localhost:5000/api/candidates', formData);
    navigate('/candidates');
  };

  return (
    <div className="max-w-2xl mx-auto animate-slide-up p-4">
      <form onSubmit={handleSubmit} className="glass-panel rounded-3xl p-10">
        <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-blue-600 mb-8">Add New Candidate</h2>
        <div className="space-y-6">
          <input required placeholder="Full Name" className="w-full px-6 py-4 rounded-2xl bg-white/60 border-2 border-blue-200 outline-none font-bold" onChange={e => setFormData({...formData, full_name: e.target.value})} />
          <input required type="email" placeholder="Email Address" className="w-full px-6 py-4 rounded-2xl bg-white/60 border-2 border-blue-200 outline-none font-bold" onChange={e => setFormData({...formData, email: e.target.value})} />
          <input required placeholder="Designation (Job Title)" className="w-full px-6 py-4 rounded-2xl bg-white/60 border-2 border-blue-200 outline-none font-bold" onChange={e => setFormData({...formData, designation: e.target.value})} />
          <button type="submit" className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-6 py-4 rounded-2xl font-black text-lg shadow-xl hover:scale-[1.02] transition-all">Save Profile</button>
        </div>
      </form>
    </div>
  );
};

const OfferGenerator = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const candidate = location.state?.candidate;
  const [templates, setTemplates] = useState([]);
  const [selectedTpl, setSelectedTpl] = useState('');
  const [salary, setSalary] = useState('');
  const [doj, setDoj] = useState('');
  const [preview, setPreview] = useState('');

  useEffect(() => { axios.get('http://localhost:5000/api/templates').then(res => setTemplates(res.data)); }, []);

  useEffect(() => {
    if (selectedTpl) {
      let html = templates.find(t => t.id === parseInt(selectedTpl))?.body_html || '';
      html = html.replace(/{{name}}/g, `<span class="text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-orange-500 font-black text-xl px-1">${candidate?.full_name}</span>`);
      html = html.replace(/{{designation}}/g, `<span class="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-indigo-600 font-black px-1">${candidate?.designation}</span>`);
      html = html.replace(/{{salary}}/g, salary ? `<span class="text-emerald-600 font-black px-1">$${salary}</span>` : '<span class="text-slate-400 italic">[Salary]</span>');
      html = html.replace(/{{doj}}/g, doj ? `<span class="text-blue-600 font-black px-1">${doj}</span>` : '<span class="text-slate-400 italic">[Date]</span>');
      setPreview(html);
    }
  }, [selectedTpl, salary, doj, templates, candidate]);

  const handleGenerate = async () => {
    await axios.post('http://localhost:5000/api/offers', { candidate_id: candidate.id, template_id: selectedTpl, salary, joining_date: doj });
    navigate('/offers');
  };

  if (!candidate) return null;

  return (
    <div className="animate-slide-up p-4">
      <div className="glass-panel rounded-3xl p-8 mb-8 flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black text-purple-700">Generate Official Offer</h2>
          <p className="text-slate-600 font-medium text-lg">Preparing document for <span className="font-black text-pink-600">{candidate.full_name}</span></p>
        </div>
        <button onClick={handleGenerate} className="bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-500 hover:to-teal-600 text-white px-8 py-4 rounded-full font-black shadow-xl transform hover:scale-105 transition-all text-lg">Finalize & Generate PDF</button>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 glass-panel rounded-3xl p-8 space-y-6 h-fit">
           <select className="w-full px-5 py-4 rounded-2xl bg-white/70 border-2 border-purple-200 outline-none font-bold text-purple-800" onChange={e => setSelectedTpl(e.target.value)}>
            <option value="">-- Select Colorful Template --</option>
            {templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <input type="number" placeholder="Annual Salary ($)" className="w-full px-5 py-4 rounded-2xl bg-white/70 border-2 border-emerald-200 outline-none font-bold text-emerald-700" onChange={e => setSalary(e.target.value)} />
          <input type="date" className="w-full px-5 py-4 rounded-2xl bg-white/70 border-2 border-blue-200 outline-none font-bold text-blue-700" onChange={e => setDoj(e.target.value)} />
        </div>
        
        <div className="lg:col-span-2 bg-white rounded-3xl shadow-2xl p-12 relative overflow-hidden border-4 border-white/50">
          <div className="absolute top-0 left-0 w-full h-4 bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500"></div>
          <div className="prose prose-lg max-w-none text-slate-800 leading-relaxed font-medium" dangerouslySetInnerHTML={{ __html: preview || '<p class="text-slate-400 text-center font-bold mt-10">Select a template to view the magic...</p>' }} />
        </div>
      </div>
    </div>
  );
};

const OfferList = () => {
  const [offers, setOffers] = useState([]);
  useEffect(() => { axios.get('http://localhost:5000/api/offers').then(res => setOffers(res.data)); }, []);

  return (
    <div className="animate-slide-up p-4">
      <div className="glass-panel rounded-3xl p-6 mb-10">
        <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-pink-600">Generated Offers</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {offers.map(offer => (
          <div key={offer.id} className="glass-panel rounded-3xl p-8 flex items-center justify-between transform hover:scale-[1.02] transition-all group">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black shadow-lg text-xl">
                {getInitials(offer.full_name)}
              </div>
              <div>
                <h3 className="text-2xl font-black text-slate-800">{offer.full_name}</h3>
                <p className="text-md font-bold text-purple-600">{offer.template_name}</p>
                <span className="inline-block mt-3 px-4 py-1.5 bg-gradient-to-r from-orange-400 to-pink-500 text-white text-xs font-black rounded-full uppercase tracking-widest shadow-md">CONFIRMED</span>
              </div>
            </div>
            <button onClick={() => window.open(`http://localhost:5000/api/offers/${offer.id}/pdf`, '_blank')} className="bg-white text-pink-600 p-4 rounded-2xl transition-all shadow-md hover:shadow-xl hover:-translate-y-1">
              <FileDown size={32} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

function App() {
  return (
    <Router>
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 p-4 overflow-y-auto h-screen z-10 relative">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/templates" element={<TemplateList />} />
            <Route path="/templates/new" element={<TemplateBuilder />} />
            <Route path="/candidates" element={<Candidates />} />
            <Route path="/candidates/new" element={<CandidateForm />} />
            <Route path="/offers/new" element={<OfferGenerator />} />
            <Route path="/offers" element={<OfferList />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;