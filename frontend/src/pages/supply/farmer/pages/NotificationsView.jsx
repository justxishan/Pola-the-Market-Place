import React from 'react';
import { NotificationsCenter } from '../components/notifications';

export default function NotificationsView({ onNavigate }) {
  return <NotificationsCenter onNavigate={onNavigate} />;
}