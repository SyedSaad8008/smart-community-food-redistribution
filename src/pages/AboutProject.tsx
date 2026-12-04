import React from 'react';
import { Award, Cpu, GraduationCap, HeartHandshake, Leaf, Users } from 'lucide-react';

export const AboutProject: React.FC = () => {
  const members = [
    { roll: '160925733197', role: 'Team Member' },
    { roll: '160925733212', role: 'Team Member' },
    { roll: '160925733215', role: 'Team Member' },
  ];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-emerald-700 to-green-900 p-6 text-white shadow-md sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-emerald-100">
          <Leaf className="h-3.5 w-3.5" />
          Smart • Local • Fast
        </div>
        <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">
          Smart Community Food Surplus Redistribution Platform
        </h2>
        <p className="mt-2 text-sm text-emerald-100/90 sm:text-base">
          To reduce food waste by connecting food donors with nearby NGOs, shelters, and volunteers
          through an easy-to-use food redistribution platform.
        </p>
      </div>

      {/* Team Credits Card */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Project Team Details</h3>
              <p className="text-xs text-slate-500">Academic Project Credits</p>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-3 text-sm pt-2">
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-xs font-semibold text-slate-500">Team Name</dt>
              <dd className="mt-0.5 font-extrabold text-emerald-800">NUTRINEX</dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-xs font-semibold text-slate-500">Team Number</dt>
              <dd className="mt-0.5 font-extrabold text-slate-900">6</dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-xs font-semibold text-slate-500">Department</dt>
              <dd className="mt-0.5 font-bold text-slate-900">CSE-D</dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-xs font-semibold text-slate-500">Section</dt>
              <dd className="mt-0.5 font-bold text-slate-900">B2</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Team Members</h3>
              <p className="text-xs text-slate-500">Roll Numbers — CSE-D (B2)</p>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            {members.map((member, index) => (
              <div
                key={member.roll}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                    {index + 1}
                  </span>
                  <span className="font-mono text-sm font-bold text-slate-900">{member.roll}</span>
                </div>
                <span className="text-xs font-semibold text-emerald-700">{member.role}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Objective & Architecture */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-emerald-800 font-bold">
            <HeartHandshake className="h-5 w-5 text-emerald-600" />
            <h3>Project Objective</h3>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">
            To reduce food waste by connecting food donors with nearby NGOs, shelters, and
            volunteers through an easy-to-use food redistribution platform.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-emerald-800 font-bold">
            <Cpu className="h-5 w-5 text-emerald-600" />
            <h3>Technology Stack</h3>
          </div>
          <ul className="space-y-1.5 text-sm text-slate-600">
            <li className="flex items-center gap-2">
              <Award className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>
                <strong>Frontend:</strong> React, TypeScript, Tailwind CSS, Lucide Icons
              </span>
            </li>
            <li className="flex items-center gap-2">
              <Award className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>
                <strong>Backend:</strong> Python FastAPI with automatic local SQLite storage
              </span>
            </li>
            <li className="flex items-center gap-2">
              <Award className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>
                <strong>Demo Mode:</strong> Zero-config local startup + offline browser fallback
              </span>
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
};
