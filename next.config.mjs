///** @type {import('next').NextConfig} */
//const nextConfig = {
//  images: { unoptimized: true },
//
//  // 🔥 IMPORTANT FIX
//  experimental: {
//    serverActions: true,
//  },
//};
//
//export default nextConfig;
/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['pdfjs-dist', 'mongodb-client-encryption'],
  images: { unoptimized: true },
  async headers() {
    return [{ source: '/downloads/jaya-driver.apk', headers: [{ key: 'Content-Type', value: 'application/vnd.android.package-archive' }, { key: 'Content-Disposition', value: 'attachment; filename="jaya-driver.apk"' }, { key: 'Cache-Control', value: 'no-store' }] }, { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' }] }];
  },
};

export default nextConfig;

// /** @type {import('next').NextConfig} */
// const nextConfig = {
//   output: "standalone",

//   images: {
//     unoptimized: true,
//   },

//   webpack: (config) => {
//     config.resolve.fallback = {
//       ...config.resolve.fallback,
//       fs: false,
//       path: false,
//       stream: false,
//     };

//     return config;
//   },
// };

// export default nextConfig;




// /** @type {import('next').NextConfig} */
// const nextConfig = {
//      // 👇 tells Next.js to build a fully static site in /out
// // ✅ build fully static site

//   // 👇 only if you’re using <Image>; skip if you don’t
//   images: { unoptimized: true },

//   webpack: (config) => {

//     // Prevent Next from trying to use node-only modules
//     config.resolve.fallback = {
//       ...config.resolve.fallback,
//       canvas: false,
//       fs: false,
//       path: false,
//       stream: false,
//     };

//     // Allow .wasm files (for pdfjs)
//     config.module.rules.push({
//       test: /\.wasm$/,
//       type: "asset/resource",
//     });

//     return config;
//   },

//   };

  
//   export default nextConfig;
  
