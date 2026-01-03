import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          Chegou Entrega
        </h1>
        <p className="text-xl text-gray-600 mb-12">
          Sistema completo de gerenciamento de entregas em condomínios
        </p>

        <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
          <Link
            href="/admin/login"
            className="block p-8 bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow border-2 border-transparent hover:border-blue-500"
          >
            <div className="text-4xl mb-4">🏢</div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
              Administrador
            </h2>
            <p className="text-gray-600">
              Gerenciar apartamentos, moradores e encomendas
            </p>
          </Link>

          <Link
            href="/resident/login"
            className="block p-8 bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow border-2 border-transparent hover:border-indigo-500"
          >
            <div className="text-4xl mb-4">👤</div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
              Morador
            </h2>
            <p className="text-gray-600">
              Visualizar e retirar suas encomendas
            </p>
          </Link>
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/register"
            className="inline-flex items-center justify-center px-8 py-4 border border-transparent text-lg font-medium rounded-full text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1"
          >
            ✨ Começar Agora
          </Link>
        </div>

        <div className="mt-12 text-sm text-gray-500">
          Sistema de QR Code para retirada segura de encomendas
        </div>
      </div>
    </div>
  );
}
