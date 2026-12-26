import {test} from 'node:test';
import assert from 'node:assert/strict';
import {wrap,lerp,railTransform} from '../src/physics.js';
test('wrap repeats in either direction',()=>{assert.equal(wrap(-1,15),14);assert.equal(wrap(16,15),1)});
test('lerp uses requested factor',()=>assert.equal(lerp(0,100),8));
test('center is full front-view',()=>{const f=railTransform(500,1000);assert.equal(f.angle,0);assert.equal(f.scale,1.15);assert.equal(f.opacity,1)});
test('edges are turned to either side',()=>{const a=railTransform(0,1000),b=railTransform(1000,1000);assert.equal(a.angle,-75);assert.equal(b.angle,75);assert.ok(Math.abs(a.scaleX-.35)<1e-9);assert.equal(b.opacity,.9)});
test('hover lifts product and velocity swing is clamped',()=>{assert.equal(railTransform(500,1000,100,true).y,-14);assert.equal(railTransform(500,1000,100,true).swing,7)});
