module.exports = {
  apps: [{
    name: 'funtime-panel',
    script: 'node_modules/next/dist/bin/next',
    args: 'start -p 3005',
    cwd: '/home/weave/funtime-panel',
    instances: 1,
    exec_mode: 'fork',
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production'
    }
  }]
}