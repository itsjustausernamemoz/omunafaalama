import React from 'react';

export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center rounded-xl border-2 border-dashed border-app-border bg-sand/20 py-16">
      {Icon && (
        <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center mb-5 shadow-sm border border-app-border text-earth-lt">
          <Icon className="w-8 h-8" />
        </div>
      )}
      <h3 className="font-playfair text-xl font-bold text-earth mb-2">{title}</h3>
      <p className="text-sm text-app-text-2 max-w-sm mx-auto mb-6 leading-relaxed">{description}</p>
      {action}
    </div>
  );
}
