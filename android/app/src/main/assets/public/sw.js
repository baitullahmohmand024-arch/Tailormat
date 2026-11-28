/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-7e5eb42b'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "sql-wasm.wasm",
    "revision": "bf9ecceabd179c8b7a083cfb1ece1dd2"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "79792163bc6e824d65d190f4e3729238"
  }, {
    "url": "pwa-512x512.png",
    "revision": "b6b96d2d45075de3c91389bc1bf8db45"
  }, {
    "url": "pwa-192x192.png",
    "revision": "ee8a1fb05f89114a2a68dd87b0d337f7"
  }, {
    "url": "index.html",
    "revision": "c8fa3ffaca91fa60577e02996c12cc94"
  }, {
    "url": "icon.svg",
    "revision": "6da4a55419df7d99b67e01b9f827ff4f"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "9055224bb0fe5ce86f26056144e3fd4a"
  }, {
    "url": "src/assets/images/tailor_setup_fabric_1795886392652.jpg",
    "revision": "17b5ce3684cb44f312320b59d9aa6321"
  }, {
    "url": "src/assets/images/tailor_hero_suit_1795886392689.jpg",
    "revision": "72aa45912329fb6703ff207e3d853a4c"
  }, {
    "url": "src/assets/images/garment_waistcoat_1795886394001.jpg",
    "revision": "be2e846cc974934ef5b1cb25c37be578"
  }, {
    "url": "src/assets/images/garment_trousers_1795886393263.jpg",
    "revision": "bebb7dd104ca3b91ffd7f91b6e46317a"
  }, {
    "url": "src/assets/images/garment_shalwar_kameez_1795886392748.jpg",
    "revision": "bcc78c3c0ef7f601f329c5c5c5e04036"
  }, {
    "url": "src/assets/images/garment_dress_shirt_1795886394317.jpg",
    "revision": "da012557d452fc47697b467b967cc11d"
  }, {
    "url": "assets/workbox-window.prod.es5-Bd17z0YL.js",
    "revision": null
  }, {
    "url": "assets/web-C-eOkAQl.js",
    "revision": null
  }, {
    "url": "assets/web-BJ01251Y.js",
    "revision": null
  }, {
    "url": "assets/purify.es-BQJV6A36.js",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-vietnamese-700-normal-CV6qDkkj.woff2",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-vietnamese-700-normal-BCh_uG_5.woff",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-vietnamese-600-normal-Y4VTTRme.woff2",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-vietnamese-600-normal-5YsyKbU1.woff",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-vietnamese-500-normal-DiU8zqi-.woff2",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-vietnamese-500-normal-CvE5C8T-.woff",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-vietnamese-400-normal-Cg2kxhWu.woff2",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-vietnamese-400-normal-B8TCSmUq.woff",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-latin-ext-700-normal-BajbvANd.woff2",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-latin-ext-700-normal-8-d-IyIQ.woff",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-latin-ext-600-normal-DQgPU_Cg.woff2",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-latin-ext-600-normal-B0WRRYJ1.woff",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-latin-ext-500-normal-CqEEAICU.woff",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-latin-ext-500-normal-9VZagAe1.woff2",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-latin-ext-400-normal-D127hM_v.woff2",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-latin-ext-400-normal-2ppkqaOR.woff",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-latin-700-normal-DqEcQeE5.woff",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-latin-700-normal-CfpNZvy6.woff2",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-latin-600-normal-DLTa1BUW.woff2",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-latin-600-normal-BR_Ojra4.woff",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-latin-500-normal-DYtqi0QS.woff",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-latin-500-normal-Bf-nb4oT.woff2",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-latin-400-normal-Dhut76fR.woff2",
    "revision": null
  }, {
    "url": "assets/plus-jakarta-sans-latin-400-normal-BDKaGhyp.woff",
    "revision": null
  }, {
    "url": "assets/playfair-display-vietnamese-700-normal-Cr1rw0mr.woff",
    "revision": null
  }, {
    "url": "assets/playfair-display-vietnamese-700-normal-CaKJSIny.woff2",
    "revision": null
  }, {
    "url": "assets/playfair-display-vietnamese-600-normal-ICsRR-qJ.woff2",
    "revision": null
  }, {
    "url": "assets/playfair-display-vietnamese-600-normal-BPJkAZPN.woff",
    "revision": null
  }, {
    "url": "assets/playfair-display-latin-ext-700-normal-D5HUU8GT.woff",
    "revision": null
  }, {
    "url": "assets/playfair-display-latin-ext-700-normal-C58ejOkc.woff2",
    "revision": null
  }, {
    "url": "assets/playfair-display-latin-ext-600-normal-CEjQclLc.woff2",
    "revision": null
  }, {
    "url": "assets/playfair-display-latin-ext-600-normal-BumBfC1v.woff",
    "revision": null
  }, {
    "url": "assets/playfair-display-latin-700-normal-CuDiGg7c.woff2",
    "revision": null
  }, {
    "url": "assets/playfair-display-latin-700-normal-Bc_1Q1cG.woff",
    "revision": null
  }, {
    "url": "assets/playfair-display-latin-600-normal-CxxueQ0Z.woff",
    "revision": null
  }, {
    "url": "assets/playfair-display-latin-600-normal-CZLGqjJe.woff2",
    "revision": null
  }, {
    "url": "assets/playfair-display-cyrillic-700-normal-Dw3uKy19.woff2",
    "revision": null
  }, {
    "url": "assets/playfair-display-cyrillic-700-normal-Dk1mTcxf.woff",
    "revision": null
  }, {
    "url": "assets/playfair-display-cyrillic-600-normal-oLY6jnZ7.woff2",
    "revision": null
  }, {
    "url": "assets/playfair-display-cyrillic-600-normal-DbWAkkgN.woff",
    "revision": null
  }, {
    "url": "assets/jetbrains-mono-vietnamese-500-normal-DNRqzVM1.woff",
    "revision": null
  }, {
    "url": "assets/jetbrains-mono-vietnamese-400-normal-CqNFfHCs.woff",
    "revision": null
  }, {
    "url": "assets/jetbrains-mono-latin-ext-500-normal-ckzbgY84.woff",
    "revision": null
  }, {
    "url": "assets/jetbrains-mono-latin-ext-500-normal-Cut-4mMH.woff2",
    "revision": null
  }, {
    "url": "assets/jetbrains-mono-latin-ext-400-normal-fXTG6kC5.woff",
    "revision": null
  }, {
    "url": "assets/jetbrains-mono-latin-ext-400-normal-Bc8Ftmh3.woff2",
    "revision": null
  }, {
    "url": "assets/jetbrains-mono-latin-500-normal-CJOVTJB7.woff",
    "revision": null
  }, {
    "url": "assets/jetbrains-mono-latin-500-normal-BWZEU5yA.woff2",
    "revision": null
  }, {
    "url": "assets/jetbrains-mono-latin-400-normal-V6pRDFza.woff2",
    "revision": null
  }, {
    "url": "assets/jetbrains-mono-latin-400-normal-6-qcROiO.woff",
    "revision": null
  }, {
    "url": "assets/jetbrains-mono-greek-500-normal-JpySY46c.woff2",
    "revision": null
  }, {
    "url": "assets/jetbrains-mono-greek-500-normal-D7SFKleX.woff",
    "revision": null
  }, {
    "url": "assets/jetbrains-mono-greek-400-normal-C190GLew.woff2",
    "revision": null
  }, {
    "url": "assets/jetbrains-mono-greek-400-normal-B9oWc5Lo.woff",
    "revision": null
  }, {
    "url": "assets/jetbrains-mono-cyrillic-500-normal-DmUKJPL_.woff2",
    "revision": null
  }, {
    "url": "assets/jetbrains-mono-cyrillic-500-normal-DJqRU3vO.woff",
    "revision": null
  }, {
    "url": "assets/jetbrains-mono-cyrillic-400-normal-ugxPyKxw.woff",
    "revision": null
  }, {
    "url": "assets/jetbrains-mono-cyrillic-400-normal-BEIGL1Tu.woff2",
    "revision": null
  }, {
    "url": "assets/index.es-rMySZ6fb.js",
    "revision": null
  }, {
    "url": "assets/index-DMydk8JE.css",
    "revision": null
  }, {
    "url": "assets/index-B4_JPfoH.js",
    "revision": null
  }, {
    "url": "assets/html2canvas-3vlXlanQ.js",
    "revision": null
  }, {
    "url": "assets/aistudio/file_00000000e6e88207999dbcf24da500ef_99745744.png",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "9055224bb0fe5ce86f26056144e3fd4a"
  }, {
    "url": "icon.svg",
    "revision": "6da4a55419df7d99b67e01b9f827ff4f"
  }, {
    "url": "pwa-192x192.png",
    "revision": "ee8a1fb05f89114a2a68dd87b0d337f7"
  }, {
    "url": "pwa-512x512.png",
    "revision": "b6b96d2d45075de3c91389bc1bf8db45"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "79792163bc6e824d65d190f4e3729238"
  }, {
    "url": "sql-wasm.wasm",
    "revision": "bf9ecceabd179c8b7a083cfb1ece1dd2"
  }, {
    "url": "manifest.webmanifest",
    "revision": "ff70fe0b7bdf515e5088763adf3d4785"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));

}));
