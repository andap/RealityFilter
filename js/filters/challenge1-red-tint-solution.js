(function(){

window.filters.push({
	name : 'challenge1-solution',
	author : 'workshop',
	draw : function (canvas, context) {
		var imageData = context.getImageData(0, 0, canvas.width, canvas.height);
		var data = imageData.data;

		// Solution: Add a red tint
		for (var i = 0; i < data.length; i += 4) {
			data[i] = Math.min(255, data[i] + 50); // red channel
		}

		context.putImageData(imageData, 0, 0);
	}
});

}());
