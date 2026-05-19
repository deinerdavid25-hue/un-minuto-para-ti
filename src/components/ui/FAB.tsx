"use client";

import { Plus } from "lucide-react";
import { motion } from "framer-motion";

interface FABProps {
  onClick: () => void;
}

export default function FAB({ onClick }: FABProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
      className="fixed bottom-32 right-8 w-14 h-14 bg-primary text-white rounded-full flex items-center justify-center shadow-lg shadow-rose-200 z-40"
    >
      <Plus size={28} />
    </motion.button>
  );
}

