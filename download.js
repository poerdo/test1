const https = require('https');
const fs = require('fs');
const path = require('path');

const files = {
  'index.html': 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sX2EwNDU4MTkyNTU4NzQ5ZjJhZjRiMzRjZmFkMjJlYmFjEgsSBxCDi8mokwwYAZIBJAoKcHJvamVjdF9pZBIWQhQxNTMxMjUyMTYxNTM2NzM0OTM5MQ&filename=&opi=89354086',
  'class-detail.html': 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sXzMwMjYwYjUxMjAxMTQ2MzRiMDNmMGMwODlmM2M5ODM3EgsSBxCDi8mokwwYAZIBJAoKcHJvamVjdF9pZBIWQhQxNTMxMjUyMTYxNTM2NzM0OTM5MQ&filename=&opi=89354086',
  'instructor-detail.html': 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sX2U3ZmM3ZjU3MjBmMzRmMzU4ZWVkMjQ2ZGRiYzAzNTIwEgsSBxCDi8mokwwYAZIBJAoKcHJvamVjdF9pZBIWQhQxNTMxMjUyMTYxNTM2NzM0OTM5MQ&filename=&opi=89354086',
  'library.html': 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sXzVlMjNiYTcwOGQyYjRkYmQ5ODcwZWNjZTFiZWJmMDY3EgsSBxCDi8mokwwYAZIBJAoKcHJvamVjdF9pZBIWQhQxNTMxMjUyMTYxNTM2NzM0OTM5MQ&filename=&opi=89354086',
  'membership-plans.html': 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sX2MzYzUyNWM1NmZhNDQyMjE4MGI3ZDc0NmRhY2QwNTU0EgsSBxCDi8mokwwYAZIBJAoKcHJvamVjdF9pZBIWQhQxNTMxMjUyMTYxNTM2NzM0OTM5MQ&filename=&opi=89354086',
  'checkout.html': 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sXzk0ZWJjZGUxODMyMTQ3ZGRiYTYwZGRmODlhNjk2ZTVjEgsSBxCDi8mokwwYAZIBJAoKcHJvamVjdF9pZBIWQhQxNTMxMjUyMTYxNTM2NzM0OTM5MQ&filename=&opi=89354086'
};

const download = (url, dest) => {
  return new Promise((resolve, reject) => {
    https.get(url, (response) => {
      let data = '';
      response.on('data', chunk => data += chunk);
      response.on('end', () => {
        // Replace links to connect pages
        let html = data;
        html = html.replace(/href="#"/g, 'href="javascript:void(0)"'); // prevent default #
        html = html.replace(/>Library<\/a>/g, 'href="library.html">Library</a>');
        html = html.replace(/>Classes<\/a>/g, 'href="class-detail.html">Classes</a>');
        html = html.replace(/>Instructors<\/a>/g, 'href="instructor-detail.html">Instructors</a>');
        html = html.replace(/>Join Now<\/button>/g, 'onclick="window.location.href=\'membership-plans.html\'">Join Now</button>');
        html = html.replace(/>GET STARTED<\/button>/g, 'onclick="window.location.href=\'membership-plans.html\'">GET STARTED</button>');
        html = html.replace(/>Proceed to Payment<\/button>/g, 'onclick="window.location.href=\'checkout.html\'">Proceed to Payment</button>');
        html = html.replace(/>Complete Purchase<\/button>/g, 'onclick="alert(\'Purchase Successful!\'); window.location.href=\'index.html\'">Complete Purchase</button>');
        
        // Wrap logo text in a link to home
        html = html.replace(/<span class="font-display-lg([^>]*)>MASTERY<\/span>/g, '<a href="index.html"><span class="font-display-lg$1>MASTERY</span></a>');

        fs.writeFileSync(dest, html);
        console.log(`Downloaded and processed ${dest}`);
        resolve();
      });
    }).on('error', reject);
  });
};

async function run() {
  console.log("Starting downloads...");
  for (const [filename, url] of Object.entries(files)) {
    await download(url, path.join(__dirname, filename));
  }
  console.log("All files downloaded and linked!");
}

run();
