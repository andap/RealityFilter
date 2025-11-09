(function(){

window.filters.push({
	name : 'challenge2-solution',
	author : 'workshop',
	draw : function (canvas, context) {
		var imageData = context.getImageData(0, 0, canvas.width, canvas.height);
		var data = imageData.data;

		// Solution: Increase brightness
		for (var i = 0; i < data.length; i += 4) {
			data[i] = Math.min(255, data[i] + 30);     // red
			data[i+1] = Math.min(255, data[i+1] + 30); // green
			data[i+2] = Math.min(255, data[i+2] + 30); // blue
		}

		context.putImageData(imageData, 0, 0);
	}
});

}());
